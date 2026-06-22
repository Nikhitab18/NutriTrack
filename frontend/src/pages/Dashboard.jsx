import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { FaFire, FaDumbbell, FaBreadSlice, FaCheese, FaPlus, FaBullseye, FaLightbulb, FaUtensils } from 'react-icons/fa';
import api from '../services/api';
import { AuthContext } from '../services/AuthContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [todaysMeals, setTodaysMeals] = useState([]);
  const [allMeals, setAllMeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMeals = async () => {
      try {
        const res = await api.get('meals');
        setAllMeals(res.data);
        // Filter meals for today
        const today = new Date().setHours(0, 0, 0, 0);
        const filteredToday = res.data.filter(meal => new Date(meal.date).setHours(0, 0, 0, 0) === today);
        setTodaysMeals(filteredToday);
      } catch (error) {
        console.error('Error fetching meals', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMeals();
  }, []);

  const totalNutrition = todaysMeals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fats: acc.fats + meal.fats,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );

  const targetCalories = user?.targetCalories || 2000;
  
  // Calculate approximate macro targets based on typical distribution
  // We can also make these goal-specific later
  const targetProtein = Math.round((targetCalories * 0.3) / 4);
  const targetCarbs = Math.round((targetCalories * 0.4) / 4);
  const targetFats = Math.round((targetCalories * 0.3) / 9);

  const progressPercent = Math.min((totalNutrition.calories / targetCalories) * 100, 100);
  const isOverGoal = totalNutrition.calories > targetCalories;

  // Intelligent insight message based on goal
  const getInsightMessage = () => {
    if (todaysMeals.length === 0) return "Start by adding your first meal today 🍽️";
    
    const goal = user?.goal || 'maintain';
    
    if (isOverGoal) return "⚠️ You exceeded your calorie limit for today.";
    if (totalNutrition.calories < targetCalories * 0.4 && new Date().getHours() > 18) return "⚠️ Your calorie intake is too low for this time of day.";
    
    if (totalNutrition.protein < targetProtein * 0.5) return "💪 Protein intake is low, consider adding more protein to your next meal.";
    
    const isBalanced = 
      totalNutrition.protein >= targetProtein * 0.8 && 
      totalNutrition.carbs <= targetCarbs * 1.1 && 
      totalNutrition.fats <= targetFats * 1.1;

    if (isBalanced) return "✅ Great job maintaining a balanced diet!";

    switch (goal) {
      case 'weight_loss':
      case 'fat_loss':
        if (progressPercent > 85) return "You are close to your limit. Try to focus on high-volume, low-calorie foods.";
        return "Keep it up! You're on track for your weight loss goal.";
      
      case 'muscle_gain':
      case 'high_protein_diet':
        if (totalNutrition.protein < targetProtein * 0.8) return "Add some eggs or lean protein to hit your muscle-building targets!";
        return "Great muscle-building progress! Keep hitting those protein goals.";
      
      default:
        return "You're doing great! Maintain balanced nutrition and stay active.";
    }
  };

  const insightMessage = getInsightMessage();

  // Data for Recharts BarChart (Last 7 days)
  const getLast7DaysData = () => {
    const days = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      days.push({
        date: d,
        label: i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' }),
        calories: 0
      });
    }

    allMeals.forEach(meal => {
      const mealDate = new Date(meal.date).setHours(0, 0, 0, 0);
      const dayData = days.find(d => d.date.getTime() === mealDate);
      if (dayData) {
        dayData.calories += meal.calories;
      }
    });

    return days;
  };

  // --- Smart Assistant Hub Logic ---
  
  const getDailyAnalysis = () => {
    const insights = [];
    
    if (todaysMeals.length === 0) {
      return [{ message: "No data yet", color: "text-gray-500", bgColor: "bg-gray-50", icon: "📊" }];
    }

    // Calories Status
    if (isOverGoal) {
      insights.push({ message: "Calories exceeded", status: "problem", color: "text-red-700", bgColor: "bg-red-50", icon: "🔥" });
    } else if (progressPercent > 80) {
      insights.push({ message: "Near calorie limit", status: "warning", color: "text-amber-700", bgColor: "bg-amber-50", icon: "🔥" });
    } else {
      insights.push({ message: "Calories within range", status: "good", color: "text-emerald-700", bgColor: "bg-emerald-50", icon: "🔥" });
    }

    // Protein Status
    if (totalNutrition.protein >= targetProtein * 0.9) {
      insights.push({ message: "Protein goal reached", status: "good", color: "text-emerald-700", bgColor: "bg-emerald-50", icon: "💪" });
    } else if (totalNutrition.protein < targetProtein * 0.5) {
      insights.push({ message: "Protein is low", status: "problem", color: "text-red-700", bgColor: "bg-red-50", icon: "💪" });
    } else {
      insights.push({ message: "Protein is moderate", status: "warning", color: "text-amber-700", bgColor: "bg-amber-50", icon: "💪" });
    }

    // Fat/Carbs Balance
    const carbRatio = totalNutrition.carbs / targetCarbs;
    const fatRatio = totalNutrition.fats / targetFats;

    if (carbRatio > 1.2 || fatRatio > 1.2) {
      insights.push({ message: "High macros balance", status: "warning", color: "text-amber-700", bgColor: "bg-amber-50", icon: "⚖️" });
    } else {
      insights.push({ message: "Fat intake is moderate", status: "good", color: "text-emerald-700", bgColor: "bg-emerald-50", icon: "⚖️" });
    }

    return insights;
  };

  const getPersonalizedSuggestions = () => {
    const goal = user?.goal || 'maintain';
    const baseSuggestions = {
      weight_loss: ["Include more green leafy vegetables", "Opt for black coffee or green tea", "Avoid sugary drinks"],
      muscle_gain: ["Add eggs or paneer to your next meal", "Consume protein post-workout", "Don't skip healthy fats"],
      maintain: ["Keep up the balanced variety", "Practice portion control", "Listen to hunger cues"]
    };

    let suggestions = baseSuggestions[goal] || baseSuggestions['maintain'];

    // Dynamic additions based on intake
    if (totalNutrition.protein < targetProtein * 0.7) {
      suggestions = ["Try adding a protein shake or greek yogurt", ...suggestions];
    }
    if (isOverGoal) {
      suggestions = ["Focus on hydration for the rest of the day", "Go for a 15-min walk after dinner", ...suggestions];
    }

    return suggestions.slice(0, 3);
  };

  const getWeeklyHabits = () => {
    const last7Days = getLast7DaysData();
    const activeDays = last7Days.filter(d => d.calories > 0);
    const logCount = activeDays.length;
    
    let message = `You logged meals ${logCount} out of 7 days.`;
    let detail = "Try logging daily for better tracking.";
    
    if (logCount >= 5) {
      detail = "Your calorie intake is consistent. Great job!";
    } else if (logCount > 0) {
      detail = "Keep it up! Consistency is key to reaching your goals.";
    }

    return { message, detail, logCount };
  };

  const dailyAnalysis = getDailyAnalysis();
  const personalSuggestions = getPersonalizedSuggestions();
  const weeklyHabit = getWeeklyHabits();

  const getGoalLabel = (goalValue) => {
    const goals = {
      weight_loss: 'Weight Loss',
      fat_loss: 'Fat Loss',
      muscle_gain: 'Muscle Gain',
      weight_gain: 'Weight Gain',
      maintain: 'Maintain',
      improve_fitness: 'Improve Fitness',
      balanced_diet: 'Balanced Diet',
      high_protein_diet: 'High Protein'
    };
    return goals[goalValue] || goalValue || 'Maintain';
  };

  // Data for Recharts PieChart
  const pieData = [
    { name: 'Protein (g)', value: totalNutrition.protein },
    { name: 'Carbs (g)', value: totalNutrition.carbs },
    { name: 'Fats (g)', value: totalNutrition.fats },
  ];
  const COLORS = ['#3b82f6', '#eab308', '#f97316'];

  if (loading) return <div className="text-center py-10 text-gray-500">Loading your dashboard...</div>;

  return (
    <div className="space-y-8 pb-10">
      <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-3xl p-8 text-white shadow-xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Hello, {user?.name}! 👋</h1>
            <div className="flex flex-wrap gap-3 mt-2">
              <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-lg text-sm font-medium">
                Age: {user?.age || 'Not Set'}
              </span>
              <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-lg text-sm font-medium">
                Goal: {getGoalLabel(user?.goal)}
              </span>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/20 shadow-lg">
            <p className="text-emerald-100 text-xs font-bold uppercase tracking-widest mb-1">Daily Target</p>
            <p className="text-3xl font-black">{targetCalories} kcal</p>
            <p className="text-[10px] text-emerald-200 mt-1 font-medium">Based on your goal: {getGoalLabel(user?.goal)}</p>
          </div>
        </div>
        
        <div className="mt-8 bg-white/20 backdrop-blur-md rounded-2xl p-5 flex items-start gap-4 border border-white/10">
          <div className="bg-white/30 p-2.5 rounded-xl">
            <FaLightbulb className="text-yellow-300 text-xl" />
          </div>
          <div>
            <h3 className="font-bold text-white text-lg">Assistant Insight</h3>
            <p className="text-emerald-50 leading-relaxed">{insightMessage}</p>
          </div>
        </div>
      </div>

      {/* Smart Assistant Hub Section */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <FaLightbulb className="text-yellow-500" /> Smart Assistant Hub
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Daily Analysis */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full group">
            <h3 className="font-bold text-xs uppercase tracking-widest mb-4 text-gray-400 group-hover:text-emerald-500 transition-colors">Today's Analysis</h3>
            <div className="space-y-3">
              {dailyAnalysis.map((insight, idx) => (
                <div key={idx} className={`flex items-center gap-3 p-3 rounded-xl ${insight.bgColor} ${insight.color} border border-current/10 animate-in fade-in slide-in-from-left-2 duration-300`} style={{ animationDelay: `${idx * 100}ms` }}>
                  <span className="text-xl">{insight.icon}</span>
                  <p className="text-sm font-bold leading-tight">{insight.message}</p>
                </div>
              ))}
            </div>
            <div className="mt-auto pt-6 flex items-center gap-2 text-[10px] font-bold uppercase tracking-tighter text-gray-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Smart Insights
            </div>
          </div>

          {/* Personalized Suggestions */}
          <div className="card p-6 border-t-4 border-t-blue-500 rounded-3xl hover:shadow-xl transition-all duration-300 flex flex-col h-full group">
            <h3 className="text-blue-600 font-bold text-xs uppercase tracking-widest mb-4 flex items-center gap-2 group-hover:translate-x-1 transition-transform">
              <FaUtensils className="text-[10px]" /> Recommendations
            </h3>
            <ul className="space-y-4">
              {personalSuggestions.map((tip, idx) => (
                <li key={idx} className="text-gray-700 text-sm flex items-start gap-3 p-2 rounded-lg hover:bg-blue-50 transition-colors">
                  <span className="bg-blue-100 text-blue-600 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0">{idx + 1}</span>
                  <span className="leading-tight font-medium">{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Weekly Habit Tracking */}
          <div className="card p-6 border-t-4 border-t-purple-500 rounded-3xl hover:shadow-xl transition-all duration-300 flex flex-col h-full">
            <h3 className="text-purple-600 font-bold text-xs uppercase tracking-widest mb-4">Weekly Habit Insight</h3>
            <div className="bg-purple-50 p-4 rounded-2xl mb-4 border border-purple-100">
              <p className="text-purple-900 text-base font-black mb-1">{weeklyHabit.message}</p>
              <p className="text-purple-600 text-xs font-medium">{weeklyHabit.detail}</p>
            </div>
            
            <div className="mt-auto space-y-2">
              <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <span>Consistency</span>
                <span>{Math.round((weeklyHabit.logCount / 7) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                <div className="bg-purple-500 h-full transition-all duration-1000" style={{ width: `${(weeklyHabit.logCount / 7) * 100}%` }}></div>
              </div>
              <p className="text-[10px] text-gray-400 font-medium">Updated just now</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Calories Progress Card */}
        <div className="card p-8 flex flex-col justify-center border-t-8 border-t-emerald-500 rounded-3xl hover:shadow-2xl transition-all duration-500 group">
          <h2 className="text-xl font-bold text-gray-800 mb-8 flex items-center gap-3">
            <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
              <FaBullseye />
            </div> 
            Daily Calories Goal
          </h2>
          <div className="flex justify-between items-end mb-4">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Consumed Today</p>
              <p className={`text-5xl font-black tracking-tighter ${isOverGoal ? 'text-red-500' : 'text-gray-800'}`}>
                {totalNutrition.calories} <span className="text-base font-bold text-gray-300 uppercase tracking-widest ml-1">kcal</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Remaining</p>
              <p className={`text-2xl font-black ${isOverGoal ? 'text-red-500' : 'text-emerald-600'}`}>
                {isOverGoal ? 0 : targetCalories - totalNutrition.calories} 
                <span className="text-xs font-bold ml-1">kcal</span>
              </p>
            </div>
          </div>
          
          <div className="w-full bg-gray-100 rounded-full h-8 mt-4 overflow-hidden shadow-inner p-1.5 border border-gray-50">
            <div 
              className={`h-full rounded-full transition-all duration-1000 relative overflow-hidden shadow-sm ${isOverGoal ? 'bg-gradient-to-r from-red-500 to-orange-500' : 'bg-gradient-to-r from-emerald-500 to-teal-500'}`} 
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute inset-0 bg-white/20 w-full h-full" style={{ transform: 'skewX(-45deg)', backgroundSize: '1rem 1rem', backgroundImage: 'linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent)' }}></div>
            </div>
          </div>
          <p className="text-[10px] text-gray-400 mt-4 font-bold text-center uppercase tracking-[0.2em]">
            {progressPercent >= 100 ? 'Goal Reached!' : `${Math.round(100 - progressPercent)}% left to hit your daily target`}
          </p>
        </div>

        {/* Macros Progress */}
        <div className="card p-6 md:p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Macronutrients Progress</h2>
          <div className="space-y-6">
            {/* Protein */}
            <div className="group">
              <div className="flex justify-between text-sm mb-2 items-center">
                <span className="font-bold text-gray-700 flex items-center gap-2 tracking-tight">
                  <div className="bg-blue-100 p-1.5 rounded-lg text-blue-600 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                    <FaDumbbell className="text-sm" />
                  </div> 
                  Protein
                </span>
                <span className="text-gray-400 font-bold">{totalNutrition.protein}g <span className="text-[10px] text-gray-300">/ {targetProtein}g</span></span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden p-0.5">
                <div className="bg-blue-500 h-full rounded-full transition-all duration-1000 shadow-sm" style={{ width: `${Math.min((totalNutrition.protein / targetProtein) * 100, 100)}%` }}></div>
              </div>
            </div>
            {/* Carbs */}
            <div className="group">
              <div className="flex justify-between text-sm mb-2 items-center">
                <span className="font-bold text-gray-700 flex items-center gap-2 tracking-tight">
                  <div className="bg-yellow-100 p-1.5 rounded-lg text-yellow-600 group-hover:bg-yellow-500 group-hover:text-white transition-colors">
                    <FaBreadSlice className="text-sm" />
                  </div> 
                  Carbs
                </span>
                <span className="text-gray-400 font-bold">{totalNutrition.carbs}g <span className="text-[10px] text-gray-300">/ {targetCarbs}g</span></span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden p-0.5">
                <div className="bg-yellow-500 h-full rounded-full transition-all duration-1000 shadow-sm" style={{ width: `${Math.min((totalNutrition.carbs / targetCarbs) * 100, 100)}%` }}></div>
              </div>
            </div>
            {/* Fats */}
            <div className="group">
              <div className="flex justify-between text-sm mb-2 items-center">
                <span className="font-bold text-gray-700 flex items-center gap-2 tracking-tight">
                  <div className="bg-orange-100 p-1.5 rounded-lg text-orange-600 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                    <FaCheese className="text-sm" />
                  </div> 
                  Fats
                </span>
                <span className="text-gray-400 font-bold">{totalNutrition.fats}g <span className="text-[10px] text-gray-300">/ {targetFats}g</span></span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden p-0.5">
                <div className="bg-orange-500 h-full rounded-full transition-all duration-1000 shadow-sm" style={{ width: `${Math.min((totalNutrition.fats / targetFats) * 100, 100)}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pie Chart */}
        <div className="card p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Today's Macro Breakdown</h2>
          <p className="text-sm text-gray-500 mb-6">Distribution of protein, carbs, and fats consumed today.</p>
          <div className="h-64 flex items-center justify-center">
            {totalNutrition.calories === 0 ? (
              <p className="text-gray-400">No data for today</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip formatter={(value) => `${value}g`} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2 p-2 px-3 rounded-lg bg-blue-50/50 border border-blue-100"><div className="w-2 h-2 rounded-full bg-blue-500"></div><span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Protein</span></div>
            <div className="flex items-center gap-2 p-2 px-3 rounded-lg bg-yellow-50/50 border border-yellow-100"><div className="w-2 h-2 rounded-full bg-yellow-500"></div><span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Carbs</span></div>
            <div className="flex items-center gap-2 p-2 px-3 rounded-lg bg-orange-50/50 border border-orange-100"><div className="w-2 h-2 rounded-full bg-orange-500"></div><span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Fats</span></div>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="card p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Last 7 Days Activity</h2>
          <p className="text-sm text-gray-500 mb-6">Your daily calorie intake over the past week.</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getLast7DaysData()}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <RechartsTooltip 
                  cursor={{fill: '#f3f4f6'}}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar 
                  dataKey="calories" 
                  fill="#10b981" 
                  radius={[6, 6, 0, 0]} 
                  maxBarSize={40} 
                  name="Calories"
                >
                  {getLast7DaysData().map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.calories > targetCalories ? '#ef4444' : '#10b981'} 
                      className="transition-all duration-500"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center bg-emerald-50 p-6 rounded-2xl border border-emerald-100 gap-4">
        <div>
          <h2 className="text-xl font-bold text-emerald-800">Ready to log a meal?</h2>
          <p className="text-emerald-600">Track your food to maintain your diet plan.</p>
        </div>
        <Link to="/tracker" className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto shadow-md">
          <FaPlus /> Add Meal
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
