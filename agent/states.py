from pydantic import BaseModel,Field,ConfigDict
from typing import TypedDict,List
class File(BaseModel):
    path: str=Field(description="The path to the file to be created or modified ")
    purpose:str=Field(description="The purpose of this file in the project")


class Plan(BaseModel):
    name: str=Field(description="The name of the app to be built")
    description: str=Field(description="A one line description of the app to be built")
    techstack: str=Field(description="The tech stack to be used for the app")
    features: list[str] = Field(description="A list of feature that the app should have ")
    files : list[File]=Field(description="A list of files to be created each with a path and purpose")

class ImplementationTask(BaseModel):
    filepath:str=Field(description="The path to the file to be modified")
    task_description:str=Field(description="A detailed description of the task to be performed")

class TaskPlan(BaseModel):
    implementation_steps:list[ImplementationTask]=Field(description="A list of steps to be taken to complete task")  
    model_config=ConfigDict(extra="allow")  # it will allow additional atributes into the object  of this  class even though it is not defined 
