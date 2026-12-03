import PyPDF2
import re

def extract_skills_from_resume(pdf_file):
    try:
        reader = PyPDF2.PdfReader(pdf_file)
        text = ""
        for page in reader.pages:
            text += page.extract_text()

        # कॉमन स्किल्सची यादी (तुम्ही ही यादी वाढवू शकता)
        common_skills = [
            "Python", "Java", "C++", "C", "JavaScript", "HTML", "CSS",
            "React", "Node.js", "SQL", "MySQL", "MongoDB", "PHP",
            "Machine Learning", "Data Analysis", "Tableau", "Power BI",
            "Excel", "Statistics", "Git", "AWS", "Docker", "Linux",
            "Pandas", "NumPy", "Scikit-learn", "TensorFlow", "PyTorch"
        ]

        found_skills = []
        text_lower = text.lower()

        for skill in common_skills:
            # regex वापरून शब्द शोधा (जेणेकरून 'C' मधील 'C' वेगळा सापडेल)
            pattern = r'\b' + re.escape(skill.lower()) + r'\b'
            if re.search(pattern, text_lower):
                found_skills.append(skill)

        return list(set(found_skills)) # डुप्लिकेट काढा
    except Exception as e:
        print("PDF ERROR:", e)
        return []
