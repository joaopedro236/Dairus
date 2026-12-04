from pydantic import BaseModel

class AddViewSchema(BaseModel):
    id: int
    title:str
