export interface CardSection {
  heading: string;
  body: string;
}

export interface InfoCard {
  id: string;
  title: string;
  bg: string;
  titleColor: string;
  emoji: string;
  description: string;
  sections: CardSection[];
}

export const INFO_CARDS: InfoCard[] = [
  {
    id: '1',
    title: 'Know Normal Blood\nSugar Levels',
    bg: '#F5C518',
    titleColor: '#1C1C2E',
    emoji: '🩸',
    description:
      'Knowing normal blood sugar ranges can be a crucial part of diabetes self-management. Under different conditions and age groups, ranges can vary, such as before eating or fasting, after eating a meal, children, adults, etc. If you have diabetes, the blood sugar target is the range you try to reach as much as possible. This article will introduce both normal ranges and diabetic\'s blood sugar targets specifically.',
    sections: [
      {
        heading: 'Adults Blood Sugar Ranges',
        body: 'For adults, according to diabetes.co.uk and American Diabetes Association, people without diabetes have normal fasting blood sugar levels of 70–100 mg/dL (3.9–5.6 mmol/L). After meals, blood sugar typically rises but should stay below 140 mg/dL (7.8 mmol/L) within two hours.',
      },
      {
        heading: 'Children Blood Sugar Ranges',
        body: 'For children without diabetes, normal blood sugar levels are generally between 70–100 mg/dL when fasting. After eating, levels may rise to around 140 mg/dL but should return to baseline within a couple of hours. Children with diabetes should aim for levels between 80–180 mg/dL throughout the day.',
      },
      {
        heading: 'Diabetic Blood Sugar Targets',
        body: 'The American Diabetes Association recommends a fasting target of 80–130 mg/dL (4.4–7.2 mmol/L) for most adults with diabetes. Post-meal targets should be below 180 mg/dL (10.0 mmol/L) one to two hours after eating. Your doctor may set different targets based on your individual health needs.',
      },
      {
        heading: 'When to See a Doctor',
        body: 'If your blood sugar levels are consistently above 200 mg/dL or below 70 mg/dL, you should consult your healthcare provider immediately. Symptoms like excessive thirst, frequent urination, blurred vision, or unexplained weight loss should also prompt a medical visit.',
      },
    ],
  },
  {
    id: '2',
    title: 'Learn about Diabetes',
    bg: '#0EA5E9',
    titleColor: '#FFFFFF',
    emoji: '📘',
    description:
      'Diabetes is a chronic health condition that affects how your body turns food into energy. When you eat, most food is broken down into glucose and released into your bloodstream. When blood sugar goes up, the pancreas releases insulin, which acts like a key to let blood sugar into cells. With diabetes, your body either doesn\'t make enough insulin or can\'t use it effectively.',
    sections: [
      {
        heading: 'What is Diabetes?',
        body: 'Diabetes mellitus is a group of metabolic diseases characterized by high blood sugar levels over a prolonged period. It results from defects in insulin secretion, insulin action, or both. Chronic high blood sugar is associated with long-term damage to various organs, especially the eyes, kidneys, nerves, heart, and blood vessels.',
      },
      {
        heading: 'How Insulin Works',
        body: 'Insulin is a hormone produced by the beta cells of the pancreas. It allows cells to absorb glucose from the bloodstream and use it for energy. Without sufficient insulin or proper insulin function, glucose accumulates in the blood, leading to hyperglycemia. Over time, this can cause serious health complications.',
      },
      {
        heading: 'Risk Factors',
        body: 'Risk factors include family history, obesity, physical inactivity, age over 45, ethnicity, high blood pressure, abnormal cholesterol levels, and a history of gestational diabetes. While some risk factors cannot be changed, maintaining a healthy lifestyle can significantly reduce the risk of developing Type 2 diabetes.',
      },
      {
        heading: 'Global Impact',
        body: 'According to the WHO, about 422 million people worldwide have diabetes, and 1.5 million deaths are directly attributed to diabetes each year. The prevalence has been steadily rising over the past few decades, particularly in low- and middle-income countries. Early diagnosis and proper management are critical.',
      },
    ],
  },
  {
    id: '3',
    title: 'Main Signs of\nDiabetes',
    bg: '#F97316',
    titleColor: '#FFFFFF',
    emoji: '⚠️',
    description:
      'Recognizing the early signs of diabetes is crucial for timely diagnosis and treatment. Many people with Type 2 diabetes may not notice symptoms for years, as they can develop gradually. Type 1 diabetes symptoms, on the other hand, tend to appear more quickly and can be more severe. Being aware of these warning signs can help you take action early.',
    sections: [
      {
        heading: 'Frequent Urination (Polyuria)',
        body: 'When blood sugar levels are high, the kidneys try to remove excess sugar by filtering it out through urine. This leads to more frequent urination, especially at night (nocturia). If you notice you\'re going to the bathroom much more often than usual, it could be an early sign of diabetes.',
      },
      {
        heading: 'Excessive Thirst (Polydipsia)',
        body: 'Because you\'re urinating more, your body loses more water, leading to dehydration. This triggers an increased feeling of thirst. If you find yourself constantly reaching for water or other beverages, it may be linked to elevated blood sugar levels.',
      },
      {
        heading: 'Unexplained Weight Loss',
        body: 'Despite eating normally or even more than usual, people with undiagnosed diabetes may experience significant weight loss. This occurs because the body can\'t properly use glucose for energy and begins breaking down fat and muscle for fuel instead.',
      },
      {
        heading: 'Fatigue and Blurred Vision',
        body: 'High blood sugar can make you feel unusually tired and sluggish. The cells aren\'t getting enough glucose for energy, leading to persistent fatigue. Additionally, excess sugar in the blood can cause the lens of the eye to swell, leading to temporary blurred vision.',
      },
      {
        heading: 'Slow Healing and Tingling',
        body: 'Diabetes can affect blood circulation and the body\'s ability to heal. Cuts, sores, and bruises may take longer to heal. You might also experience tingling, numbness, or pain in your hands and feet, which is a sign of diabetic neuropathy.',
      },
    ],
  },
  {
    id: '4',
    title: 'Common Types of\nDiabetes',
    bg: '#10B981',
    titleColor: '#FFFFFF',
    emoji: '🔬',
    description:
      'There are several types of diabetes, each with different causes and treatments. Understanding the differences between them is important for proper management. The most common types are Type 1, Type 2, and gestational diabetes, but there are also less common forms like LADA and MODY.',
    sections: [
      {
        heading: 'Type 1 Diabetes',
        body: 'Type 1 diabetes is an autoimmune condition where the immune system attacks and destroys the insulin-producing beta cells in the pancreas. It usually develops in children and young adults, though it can appear at any age. People with Type 1 diabetes need daily insulin injections or an insulin pump to survive.',
      },
      {
        heading: 'Type 2 Diabetes',
        body: 'Type 2 diabetes is the most common form, accounting for about 90-95% of all diabetes cases. It develops when the body becomes resistant to insulin or when the pancreas doesn\'t produce enough insulin. It is often associated with obesity, physical inactivity, and genetic factors. It can often be managed with lifestyle changes, oral medications, and sometimes insulin.',
      },
      {
        heading: 'Gestational Diabetes',
        body: 'Gestational diabetes develops during pregnancy in women who have never had diabetes before. It usually appears in the second or third trimester. While it typically resolves after delivery, women who have had gestational diabetes have a higher risk of developing Type 2 diabetes later in life.',
      },
      {
        heading: 'Other Types (LADA & MODY)',
        body: 'LADA (Latent Autoimmune Diabetes in Adults) is sometimes called Type 1.5 diabetes. It progresses more slowly than Type 1 and is often initially misdiagnosed as Type 2. MODY (Maturity Onset Diabetes of the Young) is a rare form caused by a single gene mutation and is usually diagnosed before age 25.',
      },
    ],
  },
  {
    id: '5',
    title: 'Dietary Advice for\nDiabetes',
    bg: '#EC4899',
    titleColor: '#FFFFFF',
    emoji: '🥗',
    description:
      'A well-balanced diet is one of the most important tools for managing diabetes. Eating the right foods can help control blood sugar levels, maintain a healthy weight, and reduce the risk of complications. There is no single "diabetes diet," but certain principles can guide your food choices for better health.',
    sections: [
      {
        heading: 'Carbohydrate Management',
        body: 'Carbohydrates have the greatest impact on blood sugar levels. Focus on complex carbs like whole grains, legumes, and vegetables rather than simple sugars and refined grains. Learn to count carbs and spread your intake evenly throughout the day. The glycemic index (GI) can help you choose foods that raise blood sugar more slowly.',
      },
      {
        heading: 'Recommended Foods',
        body: 'Fill your plate with non-starchy vegetables like broccoli, spinach, and peppers. Choose lean proteins such as fish, chicken, tofu, and beans. Include healthy fats from sources like avocados, nuts, and olive oil. Whole fruits in moderation are better than fruit juices, as they contain fiber that slows sugar absorption.',
      },
      {
        heading: 'Foods to Limit or Avoid',
        body: 'Reduce intake of sugary beverages, candy, pastries, and white bread. Limit processed foods high in sodium and unhealthy fats. Be cautious with alcohol, as it can cause blood sugar to drop too low, especially if you take insulin. Trans fats and excessive saturated fats should also be minimized.',
      },
      {
        heading: 'Meal Planning Tips',
        body: 'Use the plate method: fill half your plate with non-starchy vegetables, a quarter with lean protein, and a quarter with whole grains or starchy foods. Eat at regular times to help keep blood sugar stable. Don\'t skip meals, and keep healthy snacks on hand. Consider working with a registered dietitian for a personalized meal plan.',
      },
    ],
  },
  {
    id: '6',
    title: 'Test Blood Sugar\nat Home',
    bg: '#F59E0B',
    titleColor: '#1C1C2E',
    emoji: '🏠',
    description:
      'Self-monitoring of blood glucose (SMBG) is a vital part of diabetes management. Testing your blood sugar at home allows you to track how food, activity, medication, and stress affect your levels. With regular monitoring, you can make informed decisions about your daily diabetes care and share valuable data with your healthcare team.',
    sections: [
      {
        heading: 'Equipment You Need',
        body: 'To test at home, you\'ll need a blood glucose meter (glucometer), test strips compatible with your meter, a lancing device with lancets, and an alcohol swab. Many pharmacies carry starter kits. Make sure to check the expiration date on test strips and store them properly.',
      },
      {
        heading: 'Step-by-Step Testing',
        body: 'Wash your hands with warm water and soap. Insert a test strip into the meter. Use the lancing device to prick the side of your fingertip. Apply a small drop of blood to the test strip. Wait for the meter to display your reading, usually within a few seconds. Record the result along with the time and any relevant notes.',
      },
      {
        heading: 'When to Test',
        body: 'Common testing times include first thing in the morning (fasting), before meals, 2 hours after meals, before and after exercise, and at bedtime. Your doctor may recommend more or fewer tests depending on your type of diabetes and treatment plan. People on insulin often need to test more frequently.',
      },
      {
        heading: 'Understanding Your Results',
        body: 'Fasting readings of 80–130 mg/dL are generally considered on target for people with diabetes. Post-meal readings should be below 180 mg/dL. Keep a log of your results to identify patterns. If your readings are consistently out of range, contact your healthcare provider to adjust your treatment plan.',
      },
    ],
  },
  {
    id: '7',
    title: 'Diabetes &\nExercise',
    bg: '#06B6D4',
    titleColor: '#FFFFFF',
    emoji: '🏃',
    description:
      'Regular physical activity is a key component of diabetes management. Exercise helps lower blood sugar levels, improves insulin sensitivity, and reduces the risk of heart disease. It also helps with weight management, boosts energy levels, and improves overall well-being. However, it\'s important to exercise safely when you have diabetes.',
    sections: [
      {
        heading: 'Benefits of Exercise',
        body: 'Exercise helps your muscles use glucose for energy, which lowers blood sugar levels. It improves insulin sensitivity, meaning your cells can use available insulin more effectively. Regular activity reduces the risk of cardiovascular disease, helps control weight, strengthens bones, and improves mood and sleep quality.',
      },
      {
        heading: 'Recommended Activities',
        body: 'Aim for at least 150 minutes of moderate-intensity aerobic exercise per week, such as brisk walking, cycling, or swimming. Include strength training exercises at least 2 days per week. Activities like yoga and tai chi can also help with flexibility, balance, and stress reduction. Find activities you enjoy to stay consistent.',
      },
      {
        heading: 'Exercise Precautions',
        body: 'Check your blood sugar before, during, and after exercise. Carry a fast-acting carbohydrate (like glucose tablets or juice) in case of low blood sugar. Stay hydrated and wear proper footwear to protect your feet. If your blood sugar is above 250 mg/dL, check for ketones before exercising. Avoid exercising if ketones are present.',
      },
      {
        heading: 'Getting Started Safely',
        body: 'Talk to your doctor before starting a new exercise routine, especially if you\'ve been inactive. Start slowly and gradually increase intensity and duration. Warm up before and cool down after each session. Monitor how different exercises affect your blood sugar to learn what works best for you.',
      },
    ],
  },
];