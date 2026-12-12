
/* =====================================================
   EXPENSEFLOW - LANGUAGE PREFERENCES
   Supported languages: English, Hindi and Marathi
===================================================== */

const languageSelect = document.getElementById("languageSelect");
const languageMessage = document.getElementById("languageMessage");

const LANGUAGE_STORAGE_KEY = "expenseLanguage";

const translations = {

    en: {
        "Expense Tracker": "Expense Tracker",
        "Manage your money smarter.": "Manage your money smarter.",
        "Welcome Back!": "Welcome Back!",
        "Login to continue": "Login to continue",
        "Email Address": "Email Address",
        "Password": "Password",
        "Login": "Login",
        "Don't have an account?": "Don't have an account?",
        "Sign Up": "Sign Up",
        "Create Account": "Create Account",
        "Start managing your expenses today.": "Start managing your expenses today.",
        "Full Name": "Full Name",
        "Password (minimum 8 characters)": "Password (minimum 8 characters)",
        "Already have an account?": "Already have an account?",

        "Personal Finance": "Personal Finance",
        "MAIN MENU": "MAIN MENU",
        "Overview": "Overview",
        "Transactions": "Transactions",
        "Analytics": "Analytics",
        "Budgets": "Budgets",
        "Savings Goals": "Savings Goals",
        "PREFERENCES": "PREFERENCES",
        "My Profile": "My Profile",
        "Settings": "Settings",
        "Personal Account": "Personal Account",
        "Logout": "Logout",
        "YOUR FINANCES": "YOUR FINANCES",
        "Welcome back,": "Welcome back,",
        "Account Active": "Account Active",

        "Here's what's happening with your money.": "Here's what's happening with your money.",
        "Add Transaction": "Add Transaction",
        "Total Balance": "Total Balance",
        "Your available balance": "Your available balance",
        "Total Income": "Total Income",
        "Money received": "Money received",
        "Total Expenses": "Total Expenses",
        "Money spent": "Money spent",
        "Financial Summary": "Financial Summary",
        "Your overall money position": "Your overall money position",
        "Current Balance": "Current Balance",
        "Total Transactions": "Total Transactions",
        "Quick Actions": "Quick Actions",
        "Manage your money easily": "Manage your money easily",
        "Record income or expense": "Record income or expense",
        "View Analytics": "View Analytics",
        "Understand your spending": "Understand your spending",
        "Manage Budget": "Manage Budget",
        "Plan your monthly expenses": "Plan your monthly expenses",

        "Add and manage your income and expenses.": "Add and manage your income and expenses.",
        "Add New Transaction": "Add New Transaction",
        "Enter the details of your transaction below.": "Enter the details of your transaction below.",
        "Transaction Title": "Transaction Title",
        "e.g. Grocery Shopping": "e.g. Grocery Shopping",
        "Amount (": "Amount (",
        "Enter amount": "Enter amount",
        "Transaction Type": "Transaction Type",
        "Select Type": "Select Type",
        "Income": "Income",
        "Expense": "Expense",
        "Category": "Category",
        "e.g. Food, Travel, Salary": "e.g. Food, Travel, Salary",
        "Date": "Date",
        "Transaction History": "Transaction History",
        "Edit": "Edit",
        "Delete": "Delete",
        "Update Transaction": "Update Transaction",
        "Cancel": "Cancel",
        "No Transactions Yet": "No Transactions Yet",
        "No transactions found.": "No transactions found.",

        "Financial Analytics": "Financial Analytics",
        "Understand your income, expenses and savings.": "Understand your income, expenses and savings.",
        "Time Period": "Time Period",
        "This Month": "This Month",
        "Last 6 Months": "Last 6 Months",
        "This Year": "This Year",
        "All Time": "All Time",
        "For selected period": "For selected period",
        "Net Savings": "Net Savings",
        "Income minus expenses": "Income minus expenses",
        "Savings Rate": "Savings Rate",
        "Top Spending Category": "Top Spending Category",
        "Income vs Expenses": "Income vs Expenses",
        "Compare the money you receive and spend.": "Compare the money you receive and spend.",
        "Expense Breakdown": "Expense Breakdown",
        "See where your money goes.": "See where your money goes.",
        "Monthly Spending Trend": "Monthly Spending Trend",
        "Track your expenses over time.": "Track your expenses over time.",
        "No analytics data available for this period.": "No analytics data available for this period.",

        "Plan your spending and stay within limits.": "Plan your spending and stay within limits.",
        "Total Budget": "Total Budget",
        "Your monthly budget limits": "Your monthly budget limits",
        "Total Spent": "Total Spent",
        "Your actual expenses": "Your actual expenses",
        "Remaining Budget": "Remaining Budget",
        "Amount left to spend": "Amount left to spend",
        "Create Monthly Budget": "Create Monthly Budget",
        "Set a spending limit for a category.": "Set a spending limit for a category.",
        "e.g. Food, Travel, Bills": "e.g. Food, Travel, Bills",
        "Monthly Limit (": "Monthly Limit (",
        "Enter budget amount": "Enter budget amount",
        "Month": "Month",
        "Year": "Year",
        "January": "January",
        "February": "February",
        "March": "March",
        "April": "April",
        "May": "May",
        "June": "June",
        "July": "July",
        "August": "August",
        "September": "September",
        "October": "October",
        "November": "November",
        "December": "December",
        "Create Budget": "Create Budget",
        "Cancel Edit": "Cancel Edit",
        "Your Monthly Budgets": "Your Monthly Budgets",
        "Monitor your spending category by category.": "Monitor your spending category by category.",
        "No Budgets Yet": "No Budgets Yet",
        "Create your first monthly budget to start tracking your expenses.": "Create your first monthly budget to start tracking your expenses.",
        "On Track": "On Track",
        "Warning": "Warning",
        "Over Budget": "Over Budget",
        "Spent": "Spent",
        "Remaining": "Remaining",

        "Set goals, save regularly and achieve your dreams.": "Set goals, save regularly and achieve your dreams.",
        "Total Target": "Total Target",
        "Your combined savings targets": "Your combined savings targets",
        "Total Saved": "Total Saved",
        "Money saved towards your goals": "Money saved towards your goals",
        "Remaining Amount": "Remaining Amount",
        "Amount needed to reach your goals": "Amount needed to reach your goals",
        "Create a Savings Goal": "Create a Savings Goal",
        "What are you saving money for?": "What are you saving money for?",
        "Goal Name": "Goal Name",
        "e.g. New Laptop, Vacation, Emergency Fund": "e.g. New Laptop, Vacation, Emergency Fund",
        "Target Amount (": "Target Amount (",
        "Enter your target amount": "Enter your target amount",
        "Target Date (Optional)": "Target Date (Optional)",
        "Create Goal": "Create Goal",
        "Your Savings Goals": "Your Savings Goals",
        "Track your progress and celebrate every milestone.": "Track your progress and celebrate every milestone.",
        "No Savings Goals Yet": "No Savings Goals Yet",
        "Create your first savings goal and start working towards something special.": "Create your first savings goal and start working towards something special.",
        "In Progress": "In Progress",
        "Completed": "Completed",
        "Target": "Target",
        "Saved": "Saved",
        "Edit Goal": "Edit Goal",
        "Delete Goal": "Delete Goal",

        "Manage your personal account information.": "Manage your personal account information.",
        "Profile Settings": "Profile Settings",
        "Enter your name": "Enter your name",
        "Enter your email": "Enter your email",
        "Save Changes": "Save Changes",
        "Back to Overview": "Back to Overview",

        "Manage your application preferences.": "Manage your application preferences.",
        "Currency Preferences": "Currency Preferences",
        "Choose the currency used to display amounts in ExpenseFlow.": "Choose the currency used to display amounts in ExpenseFlow.",
        "Select Currency": "Select Currency",
        "Language Preferences": "Language Preferences",
        "Choose your preferred language for ExpenseFlow.": "Choose your preferred language for ExpenseFlow.",
        "Select Language": "Select Language",
        "Your language preference will be saved in this browser and remembered when you return.": "Your language preference will be saved in this browser and remembered when you return.",
        "Your preference is saved in this browser and will be remembered when you return. Changing the currency changes the display format only. It does not convert existing amounts using exchange rates.": "Your preference is saved in this browser and will be remembered when you return. Changing the currency changes the display format only. It does not convert existing amounts using exchange rates.",

        "Language changed successfully!": "Language changed successfully!",
        "ExpenseFlow © 2026. Manage your money smarter.": "ExpenseFlow © 2026. Manage your money smarter."
    },

    hi: {
        "Expense Tracker": "खर्च ट्रैकर",
        "Manage your money smarter.": "अपने पैसों का बेहतर प्रबंधन करें।",
        "Welcome Back!": "वापसी पर स्वागत है!",
        "Login to continue": "जारी रखने के लिए लॉगिन करें",
        "Email Address": "ईमेल पता",
        "Password": "पासवर्ड",
        "Login": "लॉगिन",
        "Don't have an account?": "क्या आपका खाता नहीं है?",
        "Sign Up": "साइन अप करें",
        "Create Account": "खाता बनाएँ",
        "Start managing your expenses today.": "आज ही अपने खर्चों का प्रबंधन शुरू करें।",
        "Full Name": "पूरा नाम",
        "Password (minimum 8 characters)": "पासवर्ड (कम से कम 8 अक्षर)",
        "Already have an account?": "क्या आपका पहले से खाता है?",

        "Personal Finance": "व्यक्तिगत वित्त",
        "MAIN MENU": "मुख्य मेनू",
        "Overview": "अवलोकन",
        "Transactions": "लेन-देन",
        "Analytics": "विश्लेषण",
        "Budgets": "बजट",
        "Savings Goals": "बचत लक्ष्य",
        "PREFERENCES": "प्राथमिकताएँ",
        "My Profile": "मेरी प्रोफ़ाइल",
        "Settings": "सेटिंग्स",
        "Personal Account": "व्यक्तिगत खाता",
        "Logout": "लॉग आउट",
        "YOUR FINANCES": "आपका वित्त",
        "Welcome back,": "वापसी पर स्वागत है,",
        "Account Active": "खाता सक्रिय",

        "Here's what's happening with your money.": "यहाँ आपके पैसों का पूरा विवरण है।",
        "Add Transaction": "लेन-देन जोड़ें",
        "Total Balance": "कुल शेष राशि",
        "Your available balance": "आपकी उपलब्ध शेष राशि",
        "Total Income": "कुल आय",
        "Money received": "प्राप्त धन",
        "Total Expenses": "कुल खर्च",
        "Money spent": "खर्च किया गया धन",
        "Financial Summary": "वित्तीय सारांश",
        "Your overall money position": "आपकी कुल वित्तीय स्थिति",
        "Current Balance": "वर्तमान शेष राशि",
        "Total Transactions": "कुल लेन-देन",
        "Quick Actions": "त्वरित कार्य",
        "Manage your money easily": "अपने पैसों का आसानी से प्रबंधन करें",
        "Record income or expense": "आय या खर्च दर्ज करें",
        "View Analytics": "विश्लेषण देखें",
        "Understand your spending": "अपने खर्चों को समझें",
        "Manage Budget": "बजट प्रबंधित करें",
        "Plan your monthly expenses": "अपने मासिक खर्चों की योजना बनाएँ",

        "Add and manage your income and expenses.": "अपनी आय और खर्च जोड़ें और प्रबंधित करें।",
        "Add New Transaction": "नया लेन-देन जोड़ें",
        "Enter the details of your transaction below.": "अपने लेन-देन का विवरण नीचे दर्ज करें।",
        "Transaction Title": "लेन-देन का नाम",
        "e.g. Grocery Shopping": "जैसे किराने का सामान",
        "Enter amount": "राशि दर्ज करें",
        "Transaction Type": "लेन-देन का प्रकार",
        "Select Type": "प्रकार चुनें",
        "Income": "आय",
        "Expense": "खर्च",
        "Category": "श्रेणी",
        "e.g. Food, Travel, Salary": "जैसे भोजन, यात्रा, वेतन",
        "Date": "तारीख",
        "Transaction History": "लेन-देन का इतिहास",
        "Edit": "संपादित करें",
        "Delete": "हटाएँ",
        "Update Transaction": "लेन-देन अपडेट करें",
        "Cancel": "रद्द करें",
        "No Transactions Yet": "अभी कोई लेन-देन नहीं है",
        "No transactions found.": "कोई लेन-देन नहीं मिला।",

        "Financial Analytics": "वित्तीय विश्लेषण",
        "Understand your income, expenses and savings.": "अपनी आय, खर्च और बचत को समझें।",
        "Time Period": "समय अवधि",
        "This Month": "इस महीने",
        "Last 6 Months": "पिछले 6 महीने",
        "This Year": "इस वर्ष",
        "All Time": "पूरी अवधि",
        "For selected period": "चुनी गई अवधि के लिए",
        "Net Savings": "कुल बचत",
        "Income minus expenses": "आय में से खर्च घटाकर",
        "Savings Rate": "बचत दर",
        "Top Spending Category": "सबसे अधिक खर्च वाली श्रेणी",
        "Income vs Expenses": "आय बनाम खर्च",
        "Compare the money you receive and spend.": "प्राप्त और खर्च किए गए धन की तुलना करें।",
        "Expense Breakdown": "खर्च का विवरण",
        "See where your money goes.": "देखें कि आपका पैसा कहाँ खर्च होता है।",
        "Monthly Spending Trend": "मासिक खर्च का रुझान",
        "Track your expenses over time.": "समय के साथ अपने खर्चों को ट्रैक करें।",
        "No analytics data available for this period.": "इस अवधि के लिए कोई विश्लेषण डेटा उपलब्ध नहीं है।",

        "Plan your spending and stay within limits.": "अपने खर्च की योजना बनाएँ और सीमा में रहें।",
        "Total Budget": "कुल बजट",
        "Your monthly budget limits": "आपकी मासिक बजट सीमाएँ",
        "Total Spent": "कुल खर्च",
        "Your actual expenses": "आपके वास्तविक खर्च",
        "Remaining Budget": "शेष बजट",
        "Amount left to spend": "खर्च करने के लिए बची राशि",
        "Create Monthly Budget": "मासिक बजट बनाएँ",
        "Set a spending limit for a category.": "किसी श्रेणी के लिए खर्च की सीमा तय करें।",
        "e.g. Food, Travel, Bills": "जैसे भोजन, यात्रा, बिल",
        "Enter budget amount": "बजट राशि दर्ज करें",
        "Month": "महीना",
        "Year": "वर्ष",
        "January": "जनवरी",
        "February": "फ़रवरी",
        "March": "मार्च",
        "April": "अप्रैल",
        "May": "मई",
        "June": "जून",
        "July": "जुलाई",
        "August": "अगस्त",
        "September": "सितंबर",
        "October": "अक्टूबर",
        "November": "नवंबर",
        "December": "दिसंबर",
        "Create Budget": "बजट बनाएँ",
        "Cancel Edit": "संपादन रद्द करें",
        "Your Monthly Budgets": "आपके मासिक बजट",
        "Monitor your spending category by category.": "श्रेणी के अनुसार अपने खर्चों पर नज़र रखें।",
        "No Budgets Yet": "अभी कोई बजट नहीं है",
        "Create your first monthly budget to start tracking your expenses.": "अपने खर्चों को ट्रैक करने के लिए पहला मासिक बजट बनाएँ।",
        "On Track": "सीमा के भीतर",
        "Warning": "चेतावनी",
        "Over Budget": "बजट से अधिक",
        "Spent": "खर्च",
        "Remaining": "शेष",

        "Set goals, save regularly and achieve your dreams.": "लक्ष्य तय करें, नियमित बचत करें और अपने सपने पूरे करें।",
        "Total Target": "कुल लक्ष्य राशि",
        "Your combined savings targets": "आपके सभी बचत लक्ष्यों की राशि",
        "Total Saved": "कुल बचत",
        "Money saved towards your goals": "लक्ष्यों के लिए बचाया गया धन",
        "Remaining Amount": "शेष राशि",
        "Amount needed to reach your goals": "लक्ष्य तक पहुँचने के लिए आवश्यक राशि",
        "Create a Savings Goal": "बचत लक्ष्य बनाएँ",
        "What are you saving money for?": "आप किस चीज़ के लिए बचत कर रहे हैं?",
        "Goal Name": "लक्ष्य का नाम",
        "e.g. New Laptop, Vacation, Emergency Fund": "जैसे नया लैपटॉप, छुट्टी, आपातकालीन निधि",
        "Enter your target amount": "अपनी लक्ष्य राशि दर्ज करें",
        "Target Date (Optional)": "लक्ष्य की तारीख (वैकल्पिक)",
        "Create Goal": "लक्ष्य बनाएँ",
        "Your Savings Goals": "आपके बचत लक्ष्य",
        "Track your progress and celebrate every milestone.": "अपनी प्रगति देखें और हर उपलब्धि का जश्न मनाएँ।",
        "No Savings Goals Yet": "अभी कोई बचत लक्ष्य नहीं है",
        "Create your first savings goal and start working towards something special.": "अपना पहला बचत लक्ष्य बनाएँ और कुछ खास पाने की दिशा में आगे बढ़ें।",
        "In Progress": "प्रगति पर",
        "Completed": "पूरा हुआ",
        "Target": "लक्ष्य",
        "Saved": "बचत",
        "Edit Goal": "लक्ष्य संपादित करें",
        "Delete Goal": "लक्ष्य हटाएँ",

        "Manage your personal account information.": "अपने व्यक्तिगत खाते की जानकारी प्रबंधित करें।",
        "Profile Settings": "प्रोफ़ाइल सेटिंग्स",
        "Enter your name": "अपना नाम दर्ज करें",
        "Enter your email": "अपना ईमेल दर्ज करें",
        "Save Changes": "बदलाव सहेजें",
        "Back to Overview": "अवलोकन पर वापस जाएँ",

        "Manage your application preferences.": "अपनी एप्लिकेशन प्राथमिकताएँ प्रबंधित करें।",
        "Currency Preferences": "मुद्रा प्राथमिकताएँ",
        "Choose the currency used to display amounts in ExpenseFlow.": "ExpenseFlow में राशि दिखाने के लिए मुद्रा चुनें।",
        "Select Currency": "मुद्रा चुनें",
        "Language Preferences": "भाषा प्राथमिकताएँ",
        "Choose your preferred language for ExpenseFlow.": "ExpenseFlow के लिए अपनी पसंदीदा भाषा चुनें।",
        "Select Language": "भाषा चुनें",
        "Your language preference will be saved in this browser and remembered when you return.": "आपकी भाषा की पसंद इस ब्राउज़र में सहेजी जाएगी और अगली बार याद रखी जाएगी।",
        "Your preference is saved in this browser and will be remembered when you return. Changing the currency changes the display format only. It does not convert existing amounts using exchange rates.": "आपकी पसंद इस ब्राउज़र में सहेजी जाएगी। मुद्रा बदलने से केवल राशि दिखाने का तरीका बदलेगा। यह विनिमय दरों के अनुसार पुरानी राशियों को परिवर्तित नहीं करेगा।",

        "Language changed successfully!": "भाषा सफलतापूर्वक बदल दी गई!",
        "ExpenseFlow © 2026. Manage your money smarter.": "ExpenseFlow © 2026. अपने पैसों का बेहतर प्रबंधन करें।"
    },

    mr: {
        "Expense Tracker": "खर्च ट्रॅकर",
        "Manage your money smarter.": "तुमच्या पैशांचे अधिक चांगल्या प्रकारे व्यवस्थापन करा.",
        "Welcome Back!": "पुन्हा स्वागत आहे!",
        "Login to continue": "पुढे जाण्यासाठी लॉगिन करा",
        "Email Address": "ईमेल पत्ता",
        "Password": "पासवर्ड",
        "Login": "लॉगिन",
        "Don't have an account?": "तुमचे खाते नाही का?",
        "Sign Up": "साइन अप करा",
        "Create Account": "खाते तयार करा",
        "Start managing your expenses today.": "आजच तुमच्या खर्चाचे व्यवस्थापन सुरू करा.",
        "Full Name": "पूर्ण नाव",
        "Password (minimum 8 characters)": "पासवर्ड (किमान ८ अक्षरे)",
        "Already have an account?": "तुमचे आधीच खाते आहे का?",

        "Personal Finance": "वैयक्तिक आर्थिक व्यवस्थापन",
        "MAIN MENU": "मुख्य मेनू",
        "Overview": "आढावा",
        "Transactions": "व्यवहार",
        "Analytics": "विश्लेषण",
        "Budgets": "अंदाजपत्रक",
        "Savings Goals": "बचतीची उद्दिष्टे",
        "PREFERENCES": "प्राधान्ये",
        "My Profile": "माझे प्रोफाइल",
        "Settings": "सेटिंग्ज",
        "Personal Account": "वैयक्तिक खाते",
        "Logout": "लॉग आउट",
        "YOUR FINANCES": "तुमचे आर्थिक व्यवहार",
        "Welcome back,": "पुन्हा स्वागत आहे,",
        "Account Active": "खाते सक्रिय",

        "Here's what's happening with your money.": "तुमच्या पैशांशी संबंधित माहिती येथे पाहा.",
        "Add Transaction": "व्यवहार जोडा",
        "Total Balance": "एकूण शिल्लक",
        "Your available balance": "तुमची उपलब्ध शिल्लक",
        "Total Income": "एकूण उत्पन्न",
        "Money received": "मिळालेले पैसे",
        "Total Expenses": "एकूण खर्च",
        "Money spent": "खर्च केलेले पैसे",
        "Financial Summary": "आर्थिक सारांश",
        "Your overall money position": "तुमची एकूण आर्थिक स्थिती",
        "Current Balance": "सध्याची शिल्लक",
        "Total Transactions": "एकूण व्यवहार",
        "Quick Actions": "जलद कृती",
        "Manage your money easily": "तुमच्या पैशांचे सहज व्यवस्थापन करा",
        "Record income or expense": "उत्पन्न किंवा खर्च नोंदवा",
        "View Analytics": "विश्लेषण पाहा",
        "Understand your spending": "तुमचा खर्च समजून घ्या",
        "Manage Budget": "अंदाजपत्रक व्यवस्थापित करा",
        "Plan your monthly expenses": "तुमच्या मासिक खर्चाचे नियोजन करा",

        "Add and manage your income and expenses.": "तुमचे उत्पन्न आणि खर्च जोडा व व्यवस्थापित करा.",
        "Add New Transaction": "नवीन व्यवहार जोडा",
        "Enter the details of your transaction below.": "तुमच्या व्यवहाराचा तपशील खाली भरा.",
        "Transaction Title": "व्यवहाराचे नाव",
        "e.g. Grocery Shopping": "उदा. किराणा खरेदी",
        "Enter amount": "रक्कम भरा",
        "Transaction Type": "व्यवहाराचा प्रकार",
        "Select Type": "प्रकार निवडा",
        "Income": "उत्पन्न",
        "Expense": "खर्च",
        "Category": "श्रेणी",
        "e.g. Food, Travel, Salary": "उदा. अन्न, प्रवास, पगार",
        "Date": "तारीख",
        "Transaction History": "व्यवहारांचा इतिहास",
        "Edit": "संपादित करा",
        "Delete": "हटवा",
        "Update Transaction": "व्यवहार अद्ययावत करा",
        "Cancel": "रद्द करा",
        "No Transactions Yet": "अद्याप कोणतेही व्यवहार नाहीत",
        "No transactions found.": "कोणतेही व्यवहार आढळले नाहीत.",

        "Financial Analytics": "आर्थिक विश्लेषण",
        "Understand your income, expenses and savings.": "तुमचे उत्पन्न, खर्च आणि बचत समजून घ्या.",
        "Time Period": "कालावधी",
        "This Month": "या महिन्यात",
        "Last 6 Months": "मागील ६ महिने",
        "This Year": "या वर्षी",
        "All Time": "संपूर्ण कालावधी",
        "For selected period": "निवडलेल्या कालावधीसाठी",
        "Net Savings": "निव्वळ बचत",
        "Income minus expenses": "उत्पन्न वजा खर्च",
        "Savings Rate": "बचतीचे प्रमाण",
        "Top Spending Category": "सर्वाधिक खर्चाची श्रेणी",
        "Income vs Expenses": "उत्पन्न विरुद्ध खर्च",
        "Compare the money you receive and spend.": "मिळालेले आणि खर्च केलेले पैसे यांची तुलना करा.",
        "Expense Breakdown": "खर्चाचा तपशील",
        "See where your money goes.": "तुमचे पैसे कुठे खर्च होतात ते पाहा.",
        "Monthly Spending Trend": "मासिक खर्चाचा कल",
        "Track your expenses over time.": "कालांतराने तुमच्या खर्चाचा मागोवा घ्या.",
        "No analytics data available for this period.": "या कालावधीसाठी विश्लेषण डेटा उपलब्ध नाही.",

        "Plan your spending and stay within limits.": "तुमच्या खर्चाचे नियोजन करा आणि मर्यादेत राहा.",
        "Total Budget": "एकूण अंदाजपत्रक",
        "Your monthly budget limits": "तुमच्या मासिक खर्चाच्या मर्यादा",
        "Total Spent": "एकूण खर्च",
        "Your actual expenses": "तुमचा प्रत्यक्ष खर्च",
        "Remaining Budget": "शिल्लक अंदाजपत्रक",
        "Amount left to spend": "खर्चासाठी शिल्लक रक्कम",
        "Create Monthly Budget": "मासिक अंदाजपत्रक तयार करा",
        "Set a spending limit for a category.": "एका श्रेणीसाठी खर्चाची मर्यादा ठरवा.",
        "e.g. Food, Travel, Bills": "उदा. अन्न, प्रवास, बिले",
        "Enter budget amount": "अंदाजपत्रकाची रक्कम भरा",
        "Month": "महिना",
        "Year": "वर्ष",
        "January": "जानेवारी",
        "February": "फेब्रुवारी",
        "March": "मार्च",
        "April": "एप्रिल",
        "May": "मे",
        "June": "जून",
        "July": "जुलै",
        "August": "ऑगस्ट",
        "September": "सप्टेंबर",
        "October": "ऑक्टोबर",
        "November": "नोव्हेंबर",
        "December": "डिसेंबर",
        "Create Budget": "अंदाजपत्रक तयार करा",
        "Cancel Edit": "संपादन रद्द करा",
        "Your Monthly Budgets": "तुमचे मासिक अंदाजपत्रक",
        "Monitor your spending category by category.": "प्रत्येक श्रेणीनुसार तुमच्या खर्चावर लक्ष ठेवा.",
        "No Budgets Yet": "अद्याप अंदाजपत्रक नाही",
        "Create your first monthly budget to start tracking your expenses.": "तुमच्या खर्चाचा मागोवा घेण्यासाठी पहिले मासिक अंदाजपत्रक तयार करा.",
        "On Track": "मर्यादेत",
        "Warning": "सावधानता",
        "Over Budget": "अंदाजपत्रकापेक्षा जास्त",
        "Spent": "खर्च",
        "Remaining": "शिल्लक",

        "Set goals, save regularly and achieve your dreams.": "उद्दिष्टे ठरवा, नियमित बचत करा आणि तुमची स्वप्ने पूर्ण करा.",
        "Total Target": "एकूण उद्दिष्ट रक्कम",
        "Your combined savings targets": "तुमच्या सर्व बचत उद्दिष्टांची एकत्रित रक्कम",
        "Total Saved": "एकूण बचत",
        "Money saved towards your goals": "तुमच्या उद्दिष्टांसाठी केलेली बचत",
        "Remaining Amount": "उर्वरित रक्कम",
        "Amount needed to reach your goals": "उद्दिष्ट पूर्ण करण्यासाठी आवश्यक रक्कम",
        "Create a Savings Goal": "बचतीचे उद्दिष्ट तयार करा",
        "What are you saving money for?": "तुम्ही कशासाठी पैसे वाचवत आहात?",
        "Goal Name": "उद्दिष्टाचे नाव",
        "e.g. New Laptop, Vacation, Emergency Fund": "उदा. नवीन लॅपटॉप, सहल, आपत्कालीन निधी",
        "Enter your target amount": "तुमची उद्दिष्ट रक्कम भरा",
        "Target Date (Optional)": "उद्दिष्टाची तारीख (ऐच्छिक)",
        "Create Goal": "उद्दिष्ट तयार करा",
        "Your Savings Goals": "तुमची बचतीची उद्दिष्टे",
        "Track your progress and celebrate every milestone.": "तुमच्या प्रगतीचा मागोवा घ्या आणि प्रत्येक टप्प्याचा आनंद साजरा करा.",
        "No Savings Goals Yet": "अद्याप बचतीचे उद्दिष्ट नाही",
        "Create your first savings goal and start working towards something special.": "तुमचे पहिले बचतीचे उद्दिष्ट तयार करा आणि काहीतरी खास मिळवण्यासाठी प्रयत्न सुरू करा.",
        "In Progress": "प्रगतीपथावर",
        "Completed": "पूर्ण झाले",
        "Target": "उद्दिष्ट",
        "Saved": "बचत",
        "Edit Goal": "उद्दिष्ट संपादित करा",
        "Delete Goal": "उद्दिष्ट हटवा",

        "Manage your personal account information.": "तुमच्या वैयक्तिक खात्याची माहिती व्यवस्थापित करा.",
        "Profile Settings": "प्रोफाइल सेटिंग्ज",
        "Enter your name": "तुमचे नाव भरा",
        "Enter your email": "तुमचा ईमेल भरा",
        "Save Changes": "बदल जतन करा",
        "Back to Overview": "आढाव्याकडे परत जा",

        "Manage your application preferences.": "तुमच्या ॲपच्या प्राधान्यांचे व्यवस्थापन करा.",
        "Currency Preferences": "चलन प्राधान्ये",
        "Choose the currency used to display amounts in ExpenseFlow.": "ExpenseFlow मध्ये रक्कम दाखवण्यासाठी चलन निवडा.",
        "Select Currency": "चलन निवडा",
        "Language Preferences": "भाषा प्राधान्ये",
        "Choose your preferred language for ExpenseFlow.": "ExpenseFlow साठी तुमची आवडती भाषा निवडा.",
        "Select Language": "भाषा निवडा",
        "Your language preference will be saved in this browser and remembered when you return.": "तुमची भाषा निवड या ब्राउझरमध्ये जतन केली जाईल आणि पुढच्या वेळी लक्षात ठेवली जाईल.",
        "Your preference is saved in this browser and will be remembered when you return. Changing the currency changes the display format only. It does not convert existing amounts using exchange rates.": "तुमची निवड या ब्राउझरमध्ये जतन केली जाईल. चलन बदलल्याने फक्त रक्कम दाखवण्याची पद्धत बदलेल. विनिमय दरानुसार आधीच्या रकमा रूपांतरित होणार नाहीत.",

        "Language changed successfully!": "भाषा यशस्वीरित्या बदलली!",
        "ExpenseFlow © 2026. Manage your money smarter.": "ExpenseFlow © 2026. तुमच्या पैशांचे अधिक चांगल्या प्रकारे व्यवस्थापन करा."
    }
};


/* =====================================================
   LANGUAGE HELPERS
===================================================== */

let currentLanguage = "en";

function getTranslation(originalText) {

    const dictionary = translations[currentLanguage];

    if (!dictionary) {
        return originalText;
    }

    if (Object.prototype.hasOwnProperty.call(dictionary, originalText)) {
        return dictionary[originalText];
    }

    return originalText;
}


/* =====================================================
   TRANSLATE TEXT NODES
===================================================== */

function translateTextNodes(root = document.body) {

    if (!root) return;

    const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT
    );

    const textNodes = [];

    while (walker.nextNode()) {
        textNodes.push(walker.currentNode);
    }

    textNodes.forEach(node => {

        const originalText = node.textContent;
        const trimmedText = originalText.trim();

        if (!trimmedText) return;

        if (node.parentElement &&
            ["SCRIPT", "STYLE", "TEXTAREA"].includes(node.parentElement.tagName)) {
            return;
        }

        const translatedText = getTranslation(trimmedText);

        if (translatedText !== trimmedText) {

            const leadingSpaces = originalText.match(/^\s*/)?.[0] || "";
            const trailingSpaces = originalText.match(/\s*$/)?.[0] || "";

            node.textContent =
                leadingSpaces + translatedText + trailingSpaces;
        }

    });
}


/* =====================================================
   TRANSLATE PLACEHOLDERS AND INPUT ATTRIBUTES
===================================================== */

function translateAttributes() {

    const elements = document.querySelectorAll(
        "[placeholder], [title], [aria-label]"
    );

    elements.forEach(element => {

        ["placeholder", "title", "aria-label"].forEach(attribute => {

            if (!element.hasAttribute(attribute)) return;

            const originalValue = element.getAttribute(attribute);
            const translatedValue = getTranslation(originalValue);

            element.setAttribute(attribute, translatedValue);

        });

    });
}


/* =====================================================
   TRANSLATE DOCUMENT
===================================================== */

function applyLanguage(language) {

    if (!translations[language]) {
        language = "en";
    }

    currentLanguage = language;

    document.documentElement.lang = language;

    translateTextNodes();
    translateAttributes();

    if (languageSelect) {
        languageSelect.value = language;
    }

    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);

    if (languageMessage) {

        const messages = {
            en: "Language changed successfully!",
            hi: "भाषा सफलतापूर्वक बदल दी गई!",
            mr: "भाषा यशस्वीरित्या बदलली!"
        };

        languageMessage.textContent = messages[language];

        setTimeout(() => {
            if (languageMessage) {
                languageMessage.textContent = "";
            }
        }, 2500);
    }
}


/* =====================================================
   LANGUAGE SELECT EVENT
===================================================== */

if (languageSelect) {

    languageSelect.addEventListener("change", function () {

        applyLanguage(this.value);

    });

}


/* =====================================================
   INITIALIZE SAVED LANGUAGE
===================================================== */

function initializeLanguage() {

    const savedLanguage =
        localStorage.getItem(LANGUAGE_STORAGE_KEY) || "en";

    applyLanguage(savedLanguage);

}


/* =====================================================
   OBSERVE DYNAMICALLY GENERATED CONTENT
===================================================== */

const languageObserver = new MutationObserver(mutations => {

    mutations.forEach(mutation => {

        if (mutation.type === "childList") {

            mutation.addedNodes.forEach(node => {

                if (node.nodeType === Node.TEXT_NODE) {

                    const originalText = node.textContent.trim();

                    if (originalText) {
                        const translated = getTranslation(originalText);

                        if (translated !== originalText) {
                            node.textContent = translated;
                        }
                    }

                } else if (node.nodeType === Node.ELEMENT_NODE) {

                    translateTextNodes(node);
                    translateAttributes();

                }

            });

        }

    });

});


/* =====================================================
   START LANGUAGE SYSTEM
===================================================== */

initializeLanguage();

languageObserver.observe(document.body, {
    childList: true,
    subtree: true
});
