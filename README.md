# Digital Ward Portal — विष्णुपुर गाउँपालिका, वडा नं. ७ (सप्तरी)

पुरानो एउटै `index.html` लाई HTML / CSS / JavaScript अलग गरेर, Flask ब्याकएन्ड र SQLite डाटाबेस सहित व्यवस्थित गरिएको छ।

## चलाउने तरिका
```bash
python -m venv venv
venv\Scripts\activate          # Windows  (Linux/Mac: source venv/bin/activate)
pip install -r requirements.txt
python app.py
```
- वेबसाइट: http://127.0.0.1:5000
- प्रशासन: http://127.0.0.1:5000/admin/login.html

फाइल सिधै डबल-क्लिक (file://) गरेर खोल्दा काम गर्दैन — डाटा Flask सर्भरबाट आउँछ।

## पहिलो पटक (कुनै default पासवर्ड छैन)
`/admin/login.html` खोल्दा "प्रारम्भिक प्रशासक खाता" फारम आउँछ — User ID, मोबाइल, इमेल र पासवर्ड राखेर पहिलो प्रशासक बनाउनुहोस्।
वैकल्पिक: `python app.py create-admin`। पासवर्ड बिर्सिए: `python app.py reset-password`।

## पुरानो वेबसाइटको डाटा ल्याउने
पुरानो साइटको ड्यासबोर्डबाट "ब्याकअप" डाउनलोड गर्नुहोस् → नयाँ ड्यासबोर्ड (ब्याकअप तथा सेटिङ) बाट "पुनर्स्थापना" गर्नुहोस्।
पुराना पासवर्ड hash गरेर राखिन्छन् (`admin123` भए पहिलो लगइनमा पासवर्ड बदल्नैपर्छ)।

## संरचना
- `index.html, about.html, news.html, notices.html, contact.html` — सार्वजनिक पेज (सबैमा `js/main.js`)
- `admin/login.html, admin/dashboard.html` — प्रशासन लगइन र ड्यासबोर्ड
- `css/style.css, responsive.css` (सार्वजनिक), `css/dashboard.css` (ड्यासबोर्ड/लगइन)
- `js/store.js` (सर्भरसँग डाटा आदान-प्रदान), `main.js`, `dashboard.js`, `auth.js`, `common.js` (फारम परिभाषा)
- `app.py` — Flask API, लगइन, डाटाबेस · `database/ward.db` — SQLite (आफैँ बन्छ)
- `uploads/` — ठूला फाइल (निवेदनका कागजात, फोटो, PDF); सिधै खोल्न मिल्दैन, लगइन/अनुमति पछि मात्र API बाट
- `images/` — चिह्न/झण्डा; `ward-office.jpg` राखे "हाम्रो बारेमा" मा देखिन्छ · `documents/` — सार्वजनिक स्थिर कागजात

## सुरक्षा र उत्पादन
पासवर्ड hash गरिन्छ; लगइन प्रयासमा सीमा; निष्क्रिय सत्र स्वतः समाप्त (प्रशासक ३०, अरू १० मिनेट); सबै अनुमति सर्भरमै जाँचिन्छ।
HTTPS मा चलाउँदा `WARD_SECURE_COOKIES=1`; चलाउन `gunicorn -w 2 app:app` (Windows: `waitress-serve app:app`)।
`WARD_HOST`, `WARD_PORT`, `WARD_SECRET_KEY` environment variable ले बदल्न सकिन्छ। नियमित ब्याकअप लिनुहोस्।
