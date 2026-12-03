import PyPDF2
import io

def extract_text_from_pdf(file_stream):
    try:
        # फाईल स्ट्रीमला बाइट्स मध्ये वाचा
        pdf_bytes = file_stream.read()
        pdf_stream = io.BytesIO(pdf_bytes)

        reader = PyPDF2.PdfReader(pdf_stream)
        text = ""
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"

        if not text.strip():
            return None
        return text.strip()
    except Exception as e:
        print("PDF EXTRACTION ERROR:", e)
        return None
