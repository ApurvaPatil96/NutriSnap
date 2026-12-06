# 🥗 NutriSnap – AI-Based Food Recognition and Nutrition Estimator

**Snap Your Food. Discover Your Nutrition.**

NutriSnap is an AI-powered food recognition and nutrition tracking web application that identifies food items from uploaded images and estimates their nutritional values, including calories, proteins, carbohydrates, and fats.

The application helps users understand their eating habits, track daily food consumption, maintain a digital food diary, and monitor their nutrition progress through an interactive dashboard.

---

## 🚀 Project Overview

People often consume food without knowing its nutritional value. Manually searching for calories and tracking daily meals can be time-consuming.

NutriSnap addresses this problem by combining AI-based food recognition with nutrition estimation to make food tracking easier, faster, and more convenient.

Users can upload a food image, identify the food using AI, view estimated nutritional information, and save their meals for future tracking.

## ✨ Key Features

- **🤖 AI Food Recognition:** Identifies food items from uploaded images using AI.
- **🥗 Nutrition Estimation:** Displays estimated calories, proteins, carbohydrates, and fats.
- **⚖️ Portion Selection:** Allows users to select food quantities and calculate nutritional values accordingly.
- **📖 Food Diary:** Maintains daily food records, including breakfast, lunch, dinner, and snacks.
- **📊 Nutrition Dashboard:** Displays daily calorie intake and nutrient consumption.
- **📈 Progress Tracking:** Visualizes daily and weekly nutrition progress through interactive charts.
- **💡 Food Insights:** Provides summaries and insights based on eating habits.
- **👤 User Profile:** Allows users to manage personal details and nutrition goals.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js |
| Styling | Tailwind CSS |
| Backend | Python Flask |
| Database | SQLite |
| AI/ML | Pre-trained Food Recognition Model / AI API |
| Charts | Recharts |
| Icons | Lucide React |
| Version Control | Git & GitHub |

*The technologies listed represent the intended project stack; update them to match your actual implementation.*

## ⚙️ How NutriSnap Works

1. **Upload Food Image:** Users upload or capture an image of their meal.
2. **AI Food Recognition:** The AI model analyzes the image and predicts the food item.
3. **Nutrition Estimation:** The application retrieves or estimates the nutritional values.
4. **Select Portion:** Users choose the quantity of food consumed.
5. **Save Meal:** The food record is stored in the food diary.
6. **Track Progress:** Users monitor their daily and weekly nutritional intake through the dashboard.

## 📂 Project Structure

```text
NutriSnap/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── assets/
│       ├── App.jsx
│       └── main.jsx
│
├── backend/
│   ├── app.py
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   └── database/
│
├── README.md
└── .gitignore
```

*The folder structure may vary depending on the final implementation.*

## 💻 Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- Python 3
- pip
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/NutriSnap.git
```

### 2. Navigate to the Project Folder

```bash
cd NutriSnap
```

### 3. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 4. Install Backend Dependencies

Open another terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install the required packages:

```bash
pip install -r requirements.txt
```

### 5. Run the Application

Start the Flask backend:

```bash
python app.py
```

Start the React frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open the local URL displayed by Vite in your browser.

*Ensure that the backend API, database configuration, and AI model/API credentials are configured before running the complete application.*

## 🎯 Project Objectives

- To simplify food recognition using Artificial Intelligence.
- To provide estimated nutritional information for food items.
- To reduce the effort involved in manual calorie tracking.
- To help users maintain a digital food diary.
- To visualize daily and weekly nutrition progress.
- To encourage healthier eating habits.

## 🔮 Future Enhancements

- Real-time food recognition using a camera.
- Personalized diet recommendations.
- AI-powered meal suggestions.
- Water intake tracking.
- Integration with fitness and health applications.
- Advanced nutrition analysis and reports.

## ⚠️ Disclaimer

NutriSnap provides estimated nutritional information for general awareness and food tracking. Actual nutritional values may vary depending on ingredients, preparation methods, and portion sizes. The application is not intended to replace professional dietary or medical advice.

## 👩‍💻 Project Information

- **Project Name:** NutriSnap
- **Project Type:** Individual Project
- **Project Level:** BCA Final Year
- **Domain:** Artificial Intelligence & Machine Learning
- **Category:** HealthTech / Nutrition Tracking

## ❤️ Acknowledgement

This project is developed as part of the BCA Final Year Project to explore the practical applications of Artificial Intelligence and Machine Learning in everyday life.

---

**NutriSnap – Eat Smart. Live Healthy.** 🥗
