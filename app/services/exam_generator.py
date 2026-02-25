
import random
from app.db.supabase_client import db_manager

class ExamGenerator:
    async def generate_simulation_case(self, difficulty: str, category: str = None):
        """
        اختيار صورة وحالة طبية من الـ 6000 صورة بناءً على المعايير.
        """
        query = db_manager.client.table("clinical_images").select("*").eq("difficulty", difficulty)
        
        if category:
            query = query.eq("category", category)
            
        response = query.execute()
        
        if not response.data:
            return None
            
        # اختيار حالة عشوائية من النتائج
        selected_case = random.choice(response.data)
        
        # توليد رابط مؤقت للصورة
        signed_url = db_manager.generate_signed_url("xray-dataset", selected_case['file_path'])
        selected_case['image_url'] = signed_url['signedURL']
        
        return selected_case

exam_generator = ExamGenerator()
