from langchain_groq import ChatGroq
from langchain_core.globals import set_verbose, set_debug
from langchain_core.messages import SystemMessage, HumanMessage
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from typing import TypedDict, List, Optional
from prompts import *
from states import *
from langgraph.constants import END
from langgraph.graph import StateGraph
from langchain.agents import create_agent
from tools import *
import json
import re

load_dotenv()

set_debug(True)
set_verbose(True)

llm_groq = ChatGroq(model="openai/gpt-oss-120b")


class AgentState(TypedDict):
    user_prompt: str
    plan: Optional[Plan]
    task_plan: Optional[TaskPlan]


def parse_structured_output(llm, schema_class, prompt):
    json_instruction = (
        f"\n\nYou MUST respond with ONLY a valid JSON object matching this schema:\n"
        f"{json.dumps(schema_class.model_json_schema(), indent=2)}\n"
        f"Do NOT include any text before or after the JSON."
    )
    resp = llm.invoke(prompt + json_instruction)
    content = resp.content.strip()
    json_match = re.search(r'```(?:json)?\s*([\s\S]*?)```', content)
    if json_match:
        content = json_match.group(1).strip()
    return schema_class.model_validate_json(content)


def planner_agent(state: dict) -> dict:
    user_prompt = state["user_prompt"]
    resp = parse_structured_output(llm_groq, Plan, planner_prompt(user_prompt))
    return {"plan": resp}


def architect_agent(state: dict) -> dict:
    plan: Plan = state["plan"]
    resp = parse_structured_output(llm_groq, TaskPlan, architect_prompt(plan))
    resp.plan = plan
    return {"task_plan": resp}



def coder_agent(state: dict) -> dict:
    steps = state['task_plan'].implementation_steps
    coder_tools = [read_file, write_file, list_files, get_current_directory]
    system_prompt = coder_system_prompt()

    # Ensure the project root directory exists
    init_project_root()

    react_agent = create_agent(llm_groq, coder_tools)

    for current_task in steps:
        existing_content = read_file.invoke({"path": current_task.filepath})
        user_prompt = (
            f"Task: {current_task.task_description}\n"
            f"File: {current_task.filepath}\n"
            f"Existing content:\n{existing_content}\n"
            "Use write_file tool to save your changes."
        )
        react_agent.invoke({
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ]
        })

    return {}


graph = StateGraph(AgentState)
graph.add_node("planner", planner_agent)
graph.add_node("architect", architect_agent)
graph.add_node("coder", coder_agent)

graph.add_edge("planner", "architect")
graph.add_edge("architect", "coder")
graph.add_edge("coder", END)

graph.set_entry_point("planner")

agent = graph.compile()


if __name__ == "__main__":
    user_prompt = input("What would you like to build? ")
    result = agent.invoke({"user_prompt": user_prompt})
    print(result)