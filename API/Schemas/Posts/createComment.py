from pydantic import BaseModel
class createCommentSchema(BaseModel):
    id:int
    title:str
    comment:str