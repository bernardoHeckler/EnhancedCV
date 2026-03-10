import fitz  # PyMuPDF
import os

KNOWLEDGE_DIR = os.path.join(os.path.dirname(__file__), "..", "knowledge")


def load_platform_knowledge(platform: str) -> str:
    """
    Carrega o arquivo de conhecimento específico para uma plataforma.
    Ex: platform='Gupy' → lê knowledge/gupy.pdf e retorna o texto.
    """
    if not platform:
        return ""

    platform_key = platform.strip().lower()
    pdf_path = os.path.join(KNOWLEDGE_DIR, f"{platform_key}.pdf")

    if not os.path.exists(pdf_path):
        return ""

    try:
        doc = fitz.open(pdf_path)
        text = ""
        for page in doc:
            text += page.get_text()
        doc.close()
        return text.strip()
    except Exception as e:
        print(f"Aviso: erro ao carregar knowledge/{platform_key}.pdf: {e}")
        return ""
