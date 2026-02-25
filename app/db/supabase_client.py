
import os
from supabase import create_client, Client
from typing import Optional

class SupabaseManager:
    _instance: Optional['SupabaseManager'] = None
    _client: Optional[Client] = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(SupabaseManager, cls).__new__(cls)
            cls._instance._init_client()
        return cls._instance

    def _init_client(self):
        url: str = os.environ.get("SUPABASE_URL", "")
        key: str = os.environ.get("SUPABASE_KEY", "")
        if not url or not key:
            print("Warning: Supabase credentials missing in environment variables.")
        self._client = create_client(url, key)

    @property
    def client(self) -> Client:
        return self._client

    def generate_signed_url(self, bucket: str, path: str, expires_in: int = 900):
        """توليد روابط مؤقتة للصور لضمان الأمان."""
        return self._client.storage.from_(bucket).create_signed_url(path, expires_in)

# Global Instance
db_manager = SupabaseManager()
