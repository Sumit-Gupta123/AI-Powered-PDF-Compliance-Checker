import os
import json
from typing import List
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
from openai import OpenAI

# --- CONFIGURATION FOR LOCAL OLLAMA ---
# Point the OpenAI client to your local Ollama instance
client = OpenAI(
    base_url="http://localhost:11434/v1",
    api_key="ollama" # Required but unused for local
)
MODEL_NAME = "llama3.1" 
# --------------------------------------

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def extract_text_from_pdf(file_file) -> str:
    reader = PdfReader(file_file)
    text = ""
    # Limit pages to keep local processing fast
    for page in reader.pages[:5]: 
        text += page.extract_text() + "\n"
    return text

@app.post("/check-document")
async def check_document(
    file: UploadFile = File(...), 
    rules: str = Form(...)
):
    print("Processing file...") # Debug log
    
    # 1. Extract Text
    pdf_text = extract_text_from_pdf(file.file)
    rule_list = json.loads(rules)

    # 2. Prepare the Prompt
    # Local models need very explicit JSON instructions
    system_prompt = """
    You are a JSON-only API. You check documents against rules.
    Output ONLY a JSON object with a "results" key containing a list.
    Do not output markdown formatting like ```json or preamble text.
    
    Structure for each rule in the list:
    {
      "rule": "rule text",
      "status": "PASS" or "FAIL",
      "evidence": "quote from text",
      "reasoning": "short explanation",
      "confidence": 80
    }
    """

    user_prompt = f"""
    DOCUMENT TEXT:
    {pdf_text[:6000]} 

    RULES TO CHECK:
    {json.dumps(rule_list)}
    """

    # 3. Call Local LLM
    try:
        response = client.chat.completions.create(
            model=MODEL_NAME,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.1, # Keep it deterministic
            # 'response_format' is supported by newer Ollama versions:
            response_format={"type": "json_object"} 
        )

        result_content = response.choices[0].message.content
        print(f"Raw LLM Response: {result_content}") # Debugging help
        return json.loads(result_content)

    except Exception as e:
        print(f"Error: {e}")
        # Fallback error response if LLM fails or returns bad JSON
        return {
            "results": [
                {
                    "rule": "System Error",
                    "status": "FAIL",
                    "evidence": "N/A",
                    "reasoning": "Failed to parse local LLM response. Ensure Ollama is running.",
                    "confidence": 0
                }
            ]
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)