21 langkah
# Ekisha Backend API

Backend API untuk platform pembelajaran Bahasa Jepang berbahasa Indonesia dengan keamanan ketat.

## 🚀 Fitur Utama

- **Autentikasi JWT** dengan refresh token rotation
- **RBAC** (Role-Based Access Control) untuk user dan admin
- **Security Scanner** untuk mendeteksi SQL injection, XSS, path traversal, dll
- **Rate Limiting** berlapis (global, per IP, per user, per endpoint)
- **SRS (Spaced Repetition System)** dengan algoritma SM-2
- **Audit Logging** untuk semua aksi admin
- **Validasi Input** ketat dengan Zod dan regex anti-ReDoS
- **Password Policy** yang ketat (minimal 10 karakter, huruf besar/kecil/angka)
- **Proteksi Brute Force** dengan lockout progresif
- **OWASP Top 10 Compliance**

## 📋 Prasyarat

- Node.js 20+
- PostgreSQL 14+
- npm atau yarn

## 🛠️ Instalasi

### 1. Clone repository

```bash
git clone <repository-url>
cd backend