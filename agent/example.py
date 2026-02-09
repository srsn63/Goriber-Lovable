from langchain_groq import ChatGroq
from dotenv import load_dotenv
from pydantic import BaseModel
from typing import List

load_dotenv()

# ---------- Schemas ----------
class Movie(BaseModel):
    movie: str
    year: str
    runtime: str

class MovieList(BaseModel):
    movies: List[Movie]

# ---------- LLM ----------
llm_groq = ChatGroq(model="openai/gpt-oss-120b")

# ---------- Invocation ----------
res = llm_groq.with_structured_output(MovieList).invoke(
    "Name the top 3 movies of all time. "
    "Return movie name, release year, and runtime."
)

# ---------- Output ----------
print(res)

for m in res.movies:
    print(m.movie, m.year, m.runtime)
    
