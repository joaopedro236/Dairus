from Services.groq import groqResponse
from Validation.createAccountValidation import validateWithJSON

def editProfileValidation(name=None, description=None):
    try:
        name = str(name).strip() if name is not None else ""
        description = str(description).strip() if description is not None else ""

        if name and not validateWithJSON(name):
            return {"Status": False, "Error": "Inappropriate content"}

        if description and not validateWithJSON(description):
            return {"Status": False, "Error": "Inappropriate content"}

        if not name and not description:
            return {"Status": True}

        prompt = f"""Analyze the following name or title or comment and description.
        Determine whether it contains inappropriate, offensive, vulgar,
        hateful, or sexually explicit content.
        Return only "BLOCK" if inappropriate, or "SAFE" if acceptable.

        Name: {name}
        Description: {description}"""

        result = groqResponse(prompt)

        if not isinstance(result, dict) or "response" not in result:
            raise ValueError("Groq response invalid")

        response = str(result["response"]).strip().upper()

        if response == "BLOCK":
            return {
                "Status": False,
                "Error": "Name or description with inappropriate content"
            }

        if response != "SAFE":
            raise ValueError("Unable to validate name or description")

        return {"Status": True}

    except Exception as e:
        return {"Status": False, "Error": str(e)}