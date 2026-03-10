import fitz  # PyMuPDF


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extrai texto de um arquivo PDF em bytes."""
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    text = ""
    for page in doc:
        text += page.get_text()
    doc.close()

    text = text.strip()
    if not text:
        raise ValueError(
            "Não foi possível extrair texto deste PDF. "
            "O arquivo pode ser uma imagem escaneada. "
            "Por favor, use um PDF com texto selecionável."
        )
    return text
