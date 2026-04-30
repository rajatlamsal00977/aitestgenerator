from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "llama3.2"
    ollama_embedding_model: str = "nomic-embed-text"
    embedding_dimensions: int = 768  # match database/schema.sql vector(N); nomic-embed-text = 768
    rag_enabled: bool = True
    cors_origins: str = "http://localhost:3000"
    supabase_url: str = ""
    supabase_service_key: str = ""
    prompts_dir: str = ""  # empty = auto relative to repo root


settings = Settings()
