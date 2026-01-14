# 🚀 دليل النشر السريع - 5 دقائق

## ⚡ الطريقة الأسرع: Vercel (مجاني 100%)

### الخطوات:

#### 1️⃣ افتح Vercel
```
https://vercel.com/
```

#### 2️⃣ سجل دخول بـ GitHub
- اضغط **"Continue with GitHub"**
- وافق على الأذونات

#### 3️⃣ استورد المشروع
- اضغط **"Add New..."** → **"Project"**
- ابحث عن: `nexus-ai-platform`
- اضغط **"Import"**

#### 4️⃣ إعدادات المشروع
```
Root Directory: frontend
Framework Preset: Next.js
Build Command: pnpm install && pnpm build
Output Directory: .next
```

#### 5️⃣ متغيرات البيئة
أضف هذا المتغير:
```
NEXT_PUBLIC_API_URL = http://localhost:8000
```
*(سنحدثه لاحقاً بعد نشر Backend)*

#### 6️⃣ اضغط Deploy!
⏱️ الانتظار: 2-3 دقائق

---

## 🔧 نشر Backend على Render (مجاني)

### الخطوات:

#### 1️⃣ افتح Render
```
https://render.com/
```

#### 2️⃣ سجل دخول بـ GitHub
- اضغط **"Get Started for Free"**
- اختر **"GitHub"**

#### 3️⃣ أنشئ Web Service
- اضغط **"New +"** → **"Web Service"**
- اختر المستودع: `nexus-ai-platform`
- اضغط **"Connect"**

#### 4️⃣ إعدادات الخدمة
```
Name: nexus-ai-backend
Root Directory: backend
Runtime: Python 3
Build Command: pip install -r requirements.txt
Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
```

#### 5️⃣ متغيرات البيئة
أضف هذه المتغيرات:
```
DATABASE_PATH = /opt/render/project/data/chat_platform.db
SECRET_KEY = (أي نص عشوائي طويل)
CORS_ORIGINS = *
```

#### 6️⃣ اضغط Create Web Service
⏱️ الانتظار: 5-7 دقائق

#### 7️⃣ انسخ رابط Backend
سيكون بهذا الشكل:
```
https://nexus-ai-backend-xxxx.onrender.com
```

---

## 🔗 ربط Frontend بـ Backend

### العودة إلى Vercel:

1. افتح مشروعك على Vercel
2. اذهب إلى **Settings** → **Environment Variables**
3. عدّل `NEXT_PUBLIC_API_URL` إلى رابط Backend:
```
https://nexus-ai-backend-xxxx.onrender.com
```
4. اضغط **Save**
5. اذهب إلى **Deployments** → **Redeploy**

---

## ✅ تم! المشروع منشور

### الروابط النهائية:
- **Frontend:** `https://nexus-ai-platform.vercel.app`
- **Backend:** `https://nexus-ai-backend-xxxx.onrender.com`
- **API Docs:** `https://nexus-ai-backend-xxxx.onrender.com/docs`

---

## 🎯 الاستخدام:

1. افتح Frontend
2. اذهب إلى `/dashboard`
3. أنشئ مفتاح API
4. جرب المحادثة في `/playground`

---

## ⚠️ ملاحظات مهمة:

### Render (الخطة المجانية):
- الخدمة تدخل في وضع السكون بعد 15 دقيقة
- أول طلب بعد السكون يستغرق 30-60 ثانية
- 750 ساعة مجانية شهرياً

### Vercel (الخطة المجانية):
- لا يوجد وضع سكون
- سريع جداً
- 100GB Bandwidth شهرياً

---

## 🔄 التحديثات التلقائية:

كل `git push` إلى GitHub سيحدث المشروع تلقائياً على Vercel و Render!

---

**المشروع جاهز 100% للنشر! 🎉**
