-- Foto de perfil del usuario (URL de Cloudinary o data URL en entornos sin Cloudinary)
ALTER TABLE users ADD COLUMN IF NOT EXISTS foto_url TEXT;
