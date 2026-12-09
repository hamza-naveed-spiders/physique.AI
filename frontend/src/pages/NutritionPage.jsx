import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import {
  Apple,
  RefreshCw,
  Droplets,
  Flame,
  Beef,
  Wheat,
  Repeat,
  X,
  Loader2,
  Sparkles,
} from 'lucide-react';

const MEAL_LABELS = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  pre_workout: 'Pre-Workout Meal',
  post_workout: 'Post-Workout Meal',
  dinner: 'Dinner',
  snack: 'Optional Snack',
};

const PAKISTANI_SWAPS = {
  breakfast: [
    {
      meal_name: 'Oats, Boiled Eggs & Milk',
      foods: [
        { item: 'Rolled Oats (Dalia)', quantity: '80g dry', calories: 300 },
        { item: 'Boiled Eggs', quantity: '3 whole', calories: 210 },
        { item: 'Low-Fat Milk', quantity: '1 glass (250ml)', calories: 120 },
        { item: 'Banana', quantity: '1 medium', calories: 105 },
      ],
      calories: 735,
      protein_g: 36,
      carbs_g: 92,
      fats_g: 22,
    },
    {
      meal_name: 'Desi Omelette & Whole Wheat Roti',
      foods: [
        { item: 'Whole Wheat Roti', quantity: '2 medium', calories: 280 },
        { item: '4-Egg Masala Omelette', quantity: '4 eggs + veggies', calories: 310 },
        { item: 'Plain Dahi (Yogurt)', quantity: '150g bowl', calories: 95 },
      ],
      calories: 685,
      protein_g: 34,
      carbs_g: 62,
      fats_g: 28,
    },
  ],
  lunch: [
    {
      meal_name: 'Grilled Chicken Breast & Daal Chawal',
      foods: [
        { item: 'Chicken Breast Tikka', quantity: '180g cooked', calories: 295 },
        { item: 'Boiled White/Brown Rice', quantity: '1.5 cups', calories: 270 },
        { item: 'Masoor / Moong Daal', quantity: '1 bowl', calories: 160 },
        { item: 'Fresh Kachumber Salad', quantity: '1 plate', calories: 45 },
      ],
      calories: 770,
      protein_g: 56,
      carbs_g: 85,
      fats_g: 16,
    },
    {
      meal_name: 'Chicken Qeema with Whole Wheat Roti',
      foods: [
        { item: 'Lean Chicken Qeema', quantity: '200g cooked', calories: 340 },
        { item: 'Whole Wheat Roti', quantity: '2 pieces', calories: 280 },
        { item: 'Mint Raita', quantity: '1 bowl', calories: 80 },
      ],
      calories: 700,
      protein_g: 52,
      carbs_g: 68,
      fats_g: 20,
    },
  ],
  pre_workout: [
    {
      meal_name: 'Banana, Oats & Black Coffee',
      foods: [
        { item: 'Bananas', quantity: '2 medium', calories: 210 },
        { item: 'Roasted Chana', quantity: '30g', calories: 110 },
        { item: 'Black Coffee', quantity: '1 cup', calories: 5 },
      ],
      calories: 325,
      protein_g: 9,
      carbs_g: 68,
      fats_g: 3,
    },
    {
      meal_name: 'Boiled Potatoes & Egg Whites',
      foods: [
        { item: 'Boiled Potatoes (Aloo)', quantity: '200g', calories: 170 },
        { item: 'Boiled Egg Whites', quantity: '4 whites', calories: 70 },
        { item: 'Dates (Khajoor)', quantity: '3 pieces', calories: 70 },
      ],
      calories: 310,
      protein_g: 18,
      carbs_g: 58,
      fats_g: 1,
    },
  ],
  post_workout: [
    {
      meal_name: 'Chicken & Rice Budget Recovery',
      foods: [
        { item: 'Boiled/Grilled Chicken', quantity: '150g', calories: 245 },
        { item: 'White Rice', quantity: '1.5 cups', calories: 270 },
        { item: 'Banana', quantity: '1 medium', calories: 105 },
      ],
      calories: 620,
      protein_g: 46,
      carbs_g: 88,
      fats_g: 6,
    },
    {
      meal_name: 'Egg Whites, Milk & Banana Shake',
      foods: [
        { item: 'Skim/Low-Fat Milk', quantity: '350ml', calories: 165 },
        { item: 'Banana', quantity: '1 large', calories: 120 },
        { item: 'Boiled Eggs', quantity: '3 whole', calories: 210 },
      ],
      calories: 495,
      protein_g: 31,
      carbs_g: 50,
      fats_g: 17,
    },
  ],
  dinner: [
    {
      meal_name: 'Chicken Handi (Light Oil) & Roti',
      foods: [
        { item: 'Boneless Chicken Handi', quantity: '180g', calories: 320 },
        { item: 'Whole Wheat Roti', quantity: '2 pieces', calories: 280 },
        { item: 'Plain Yogurt (Dahi)', quantity: '1 cup', calories: 95 },
      ],
      calories: 695,
      protein_g: 50,
      carbs_g: 66,
      fats_g: 22,
    },
    {
      meal_name: 'Daal Chana, Boiled Eggs & Salad',
      foods: [
        { item: 'Chana Daal', quantity: '1.5 bowls', calories: 270 },
        { item: 'Whole Wheat Roti', quantity: '2 pieces', calories: 280 },
        { item: 'Boiled Eggs', quantity: '2 whole', calories: 140 },
      ],
      calories: 690,
      protein_g: 32,
      carbs_g: 92,
      fats_g: 18,
    },
  ],
  snack: [
    {
      meal_name: 'Dahi & Roasted Peanuts',
      foods: [
        { item: 'Plain Yogurt (Dahi)', quantity: '200g', calories: 130 },
        { item: 'Roasted Peanuts', quantity: '25g', calories: 145 },
      ],
      calories: 275,
      protein_g: 15,
      carbs_g: 14,
      fats_g: 18,
    },
    {
      meal_name: 'Kala Chana Chaat',
      foods: [
        { item: 'Boiled Black Chickpeas', quantity: '1 bowl (150g)', calories: 210 },
        { item: 'Onion, Tomato & Lemon', quantity: '1/2 cup', calories: 25 },
      ],
      calories: 235,
      protein_g: 12,
      carbs_g: 38,
      fats_g: 3,
    },
  ],
};

const NutritionPage = () => {
  const { user } = useAuth();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [swapMealTarget, setSwapMealTarget] = useState(null);
  const [swapping, setSwapping] = useState(false);

  useEffect(() => {
    loadPlan();
  }, []);

  const loadPlan = async () => {
    setLoading(true);
    try {
      const res = await api.get('/nutrition/active');
      setPlan(res.data);
    } catch {
      setPlan(null);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/nutrition/generate');
      setPlan(res.data);
      toast.success('Pakistani-friendly nutrition plan generated!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to generate nutrition plan');
    } finally {
      setGenerating(false);
    }
  };

  const handleSwapMeal = async (option) => {
    if (!swapMealTarget) return;
    setSwapping(true);
    try {
      const res = await api.put(`/nutrition/meal/${swapMealTarget.id}`, {
        new_meal_name: option.meal_name,
        new_foods: JSON.stringify(option.foods),
        new_calories: option.calories,
        new_protein_g: option.protein_g,
        new_carbs_g: option.carbs_g,
        new_fats_g: option.fats_g,
      });

      setPlan((prev) => ({
        ...prev,
        meals: prev.meals.map((m) => (m.id === swapMealTarget.id ? res.data : m)),
      }));
      toast.success(`Swapped to ${option.meal_name}`);
      setSwapMealTarget(null);
    } catch {
      toast.error('Failed to swap meal');
    } finally {
      setSwapping(false);
    }
  };

  const parseFoods = (foodsStr) => {
    if (!foodsStr) return [];
    if (Array.isArray(foodsStr)) return foodsStr;
    try {
      return JSON.parse(foodsStr);
    } catch {
      return [];
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-28 bg-[#171717] rounded-2xl" />
        <div className="h-96 bg-[#171717] rounded-2xl" />
      </div>
    );
  }

  const meals = plan?.meals || [];
  const totalMealCalories = meals.reduce((s, m) => s + (m.calories || 0), 0);
  const totalMealProtein = meals.reduce((s, m) => s + (m.protein_g || 0), 0);
  const totalMealCarbs = meals.reduce((s, m) => s + (m.carbs_g || 0), 0);
  const totalMealFats = meals.reduce((s, m) => s + (m.fats_g || 0), 0);

  const macroChartData = plan
    ? [
        { name: 'Protein (kcal)', value: Math.round((plan.protein_g || 0) * 4), color: '#DC2626' },
        { name: 'Carbs (kcal)', value: Math.round((plan.carbs_g || 0) * 4), color: '#F59E0B' },
        { name: 'Fats (kcal)', value: Math.round((plan.fats_g || 0) * 9), color: '#3B82F6' },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-500 uppercase tracking-wider mb-1">
            <Apple className="w-4 h-4" />
            Personalized Desi &amp; Macro Nutrition
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Nutrition &amp; Diet Plan</h1>
          <p className="text-sm text-gray-400 mt-1">
            Built from your BMR ({Math.round(user?.bmr || 0)} kcal), TDEE (
            {Math.round(user?.tdee || 0)} kcal), and {user?.primary_goal} goal.
          </p>
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-red-600/20"
        >
          {generating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              {plan ? 'Regenerate Diet Plan' : 'Generate Diet Plan'}
            </>
          )}
        </button>
      </div>

      {!plan ? (
        <div className="bg-[#171717] border border-[#262626] rounded-2xl p-10 text-center max-w-xl mx-auto">
          <Sparkles className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Generate Your Daily Meal Plan</h2>
          <p className="text-sm text-gray-400 mb-6">
            Get affordable Pakistani food options with calculated calories, protein, carbs, fats,
            and water intake targets.
          </p>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl"
          >
            {generating ? 'Generating...' : 'Create My Nutrition Plan'}
          </button>
        </div>
      ) : (
        <>
          {/* Macro Cards + Chart */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 grid sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#171717] border border-[#262626] rounded-xl p-5">
                <Flame className="w-5 h-5 text-red-500 mb-2" />
                <p className="text-xs text-gray-400">Daily Target</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {Math.round(plan.daily_calories)} kcal
                </p>
                <p className="text-[11px] text-gray-500 mt-1">
                  Planned meals: {Math.round(totalMealCalories)} kcal
                </p>
              </div>
              <div className="bg-[#171717] border border-[#262626] rounded-xl p-5">
                <Beef className="w-5 h-5 text-red-400 mb-2" />
                <p className="text-xs text-gray-400">Protein Target</p>
                <p className="text-2xl font-bold text-white mt-1">{Math.round(plan.protein_g)} g</p>
                <p className="text-[11px] text-gray-500 mt-1">
                  Planned meals: {Math.round(totalMealProtein)} g
                </p>
              </div>
              <div className="bg-[#171717] border border-[#262626] rounded-xl p-5">
                <Wheat className="w-5 h-5 text-yellow-500 mb-2" />
                <p className="text-xs text-gray-400">Carbs Target</p>
                <p className="text-2xl font-bold text-white mt-1">{Math.round(plan.carbs_g)} g</p>
                <p className="text-[11px] text-gray-500 mt-1">
                  Planned meals: {Math.round(totalMealCarbs)} g
                </p>
              </div>
              <div className="bg-[#171717] border border-[#262626] rounded-xl p-5">
                <Droplets className="w-5 h-5 text-blue-400 mb-2" />
                <p className="text-xs text-gray-400">Fats &amp; Water</p>
                <p className="text-2xl font-bold text-white mt-1">{Math.round(plan.fats_g)} g</p>
                <p className="text-[11px] text-blue-400 mt-1">
                  Water: {plan.water_liters} L / day (Planned fat: {Math.round(totalMealFats)}g)
                </p>
              </div>
            </div>

            <div className="lg:col-span-4 bg-[#171717] border border-[#262626] rounded-xl p-4 flex items-center gap-4">
              <div className="w-32 h-32 flex-shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={macroChartData}
                      dataKey="value"
                      innerRadius={32}
                      outerRadius={54}
                      paddingAngle={3}
                    >
                      {macroChartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0A0A0A',
                        borderColor: '#262626',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 text-xs">
                <p className="font-semibold text-white">Calorie Split</p>
                <div className="flex items-center gap-2 text-gray-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600" /> Protein (4 kcal/g)
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Carbs (4 kcal/g)
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Fats (9 kcal/g)
                </div>
              </div>
            </div>
          </div>

          {/* Meals Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {meals.map((meal) => {
              const foods = parseFoods(meal.foods);
              return (
                <div
                  key={meal.id}
                  className="bg-[#171717] border border-[#262626] rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#262626]">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-red-500">
                          {MEAL_LABELS[meal.meal_type] || meal.meal_type}
                        </span>
                        <h3 className="text-lg font-bold text-white mt-0.5">{meal.meal_name}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSwapMealTarget(meal)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#262626] hover:bg-red-600 text-xs font-medium text-white rounded-lg transition-colors flex-shrink-0"
                      >
                        <Repeat className="w-3.5 h-3.5" />
                        Swap Food
                      </button>
                    </div>

                    <div className="mt-3 space-y-2">
                      {foods.map((f, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between bg-[#0A0A0A] border border-[#262626] rounded-lg px-3.5 py-2 text-xs"
                        >
                          <div>
                            <p className="text-white font-medium">{f.item}</p>
                            <p className="text-gray-500">{f.quantity}</p>
                          </div>
                          <span className="text-gray-300 font-semibold">{f.calories} kcal</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 pt-3 border-t border-[#262626] text-center text-xs">
                    <div className="bg-[#0A0A0A] rounded-lg py-2">
                      <p className="text-gray-500">Calories</p>
                      <p className="font-bold text-white">{Math.round(meal.calories)}</p>
                    </div>
                    <div className="bg-[#0A0A0A] rounded-lg py-2">
                      <p className="text-gray-500">Protein</p>
                      <p className="font-bold text-red-400">{Math.round(meal.protein_g)}g</p>
                    </div>
                    <div className="bg-[#0A0A0A] rounded-lg py-2">
                      <p className="text-gray-500">Carbs</p>
                      <p className="font-bold text-yellow-400">{Math.round(meal.carbs_g)}g</p>
                    </div>
                    <div className="bg-[#0A0A0A] rounded-lg py-2">
                      <p className="text-gray-500">Fats</p>
                      <p className="font-bold text-blue-400">{Math.round(meal.fats_g)}g</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Swap Modal */}
      {swapMealTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 max-w-lg w-full space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#262626]">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Swap {MEAL_LABELS[swapMealTarget.meal_type] || 'Meal'}
                </h3>
                <p className="text-xs text-gray-400">
                  Choose an affordable Pakistani alternative to auto-recalculate daily totals
                </p>
              </div>
              <button
                onClick={() => setSwapMealTarget(null)}
                className="p-2 bg-[#262626] rounded-lg text-gray-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {(PAKISTANI_SWAPS[swapMealTarget.meal_type] || PAKISTANI_SWAPS.lunch).map(
                (opt, i) => (
                  <div
                    key={i}
                    className="bg-[#0A0A0A] border border-[#262626] hover:border-red-500/50 rounded-xl p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-semibold text-white text-sm">{opt.meal_name}</h4>
                      <span className="text-xs text-red-400 font-semibold">
                        {opt.calories} kcal • {opt.protein_g}g P
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">
                      {opt.foods.map((f) => `${f.item} (${f.quantity})`).join(', ')}
                    </p>
                    <button
                      type="button"
                      disabled={swapping}
                      onClick={() => handleSwapMeal(opt)}
                      className="w-full py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors"
                    >
                      {swapping ? 'Updating...' : 'Select This Meal'}
                    </button>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NutritionPage;
