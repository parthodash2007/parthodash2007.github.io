অ্যাডমিশনটেস্ট — বাংলা MCQ Exam Website

চালানোর নিয়ম:
1. ZIP ফাইল Extract করো।
2. admission_exam_bn ফোল্ডারের index.html Chrome/Edge-এ খোলো।
3. প্রশ্নব্যাংক data/questions.json ফাইলে রাখা হয়েছে।

গুরুত্বপূর্ণ:
- এটি HTML, CSS, JavaScript ও JSON-ভিত্তিক static website।
- প্রশ্নব্যাংকে ডেমো হিসেবে কিছু নমুনা প্রশ্ন দেওয়া হয়েছে; সব বিশ্ববিদ্যালয়ের পূর্ণাঙ্গ/যাচাইকৃত প্রশ্নব্যাংক নয়।
- নিজের প্রশ্ন যোগ করতে data/questions.json ফাইলের একই কাঠামো অনুসরণ করে নতুন object যোগ করো।
- answer হলো সঠিক option-এর index: প্রথম option 0, দ্বিতীয় 1, তৃতীয় 2, চতুর্থ 3।
- universities-এ DU, RU, CU, JU, SUST, JnU, KU, GST, BUP, MIST-এর সংক্ষিপ্ত নাম ব্যবহার করো।
- একই প্রশ্ন একাধিক বিশ্ববিদ্যালয়ের হলে universities array-তে একাধিক কোড দিতে পারো।
- সঠিক উত্তরে +1, ভুল উত্তরে -0.25 (Negative Marking চালু থাকলে), ফাঁকা উত্তরে 0।
- ফলাফলের ইতিহাস একই browser-এর LocalStorage-এ থাকে।
- প্রশ্নব্যাংকের ডেটা বেশি হলে বা একাধিক ডিভাইসে ব্যবহার করতে চাইলে পরবর্তীতে backend/database যোগ করতে হবে।

প্রশ্নের JSON উদাহরণ:
{
  "id": "PHY100",
  "subject": "পদার্থবিজ্ঞান",
  "paper": "১ম পত্র",
  "chapter": "ভেক্টর",
  "topic": "লব্ধি",
  "universities": ["DU", "RU"],
  "year": 2024,
  "difficulty": "মাঝারি",
  "question": "প্রশ্ন লিখো",
  "options": ["অপশন ১", "অপশন ২", "অপশন ৩", "অপশন ৪"],
  "answer": 1,
  "explanation": "ব্যাখ্যা লিখো"
}
