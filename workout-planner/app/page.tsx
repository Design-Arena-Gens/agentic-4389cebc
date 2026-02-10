'use client';

import { useState, useEffect } from 'react';

interface Exercise {
  id: string;
  name: string;
  sets?: number;
  reps?: number;
  duration?: number;
  completed?: boolean;
}

interface Workout {
  exercises: Exercise[];
}

interface WeekSchedule {
  [key: string]: Workout;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DEFAULT_EXERCISES = [
  'Push-ups', 'Squats', 'Lunges', 'Plank', 'Burpees', 'Mountain Climbers',
  'Jumping Jacks', 'Sit-ups', 'Leg Raises', 'Pull-ups', 'Dips', 'Running',
  'Cycling', 'Swimming', 'Yoga', 'Stretching', 'Deadlifts', 'Bench Press',
  'Shoulder Press', 'Bicep Curls', 'Tricep Extensions', 'Rows'
];

export default function WorkoutPlanner() {
  const [schedule, setSchedule] = useState<WeekSchedule>({});
  const [selectedDay, setSelectedDay] = useState<string>(DAYS[0]);
  const [isAddingExercise, setIsAddingExercise] = useState(false);
  const [newExercise, setNewExercise] = useState({
    name: '',
    sets: 3,
    reps: 10,
    duration: 30
  });
  const [useTime, setUseTime] = useState(false);

  useEffect(() => {
    const savedSchedule = localStorage.getItem('workoutSchedule');
    if (savedSchedule) {
      setSchedule(JSON.parse(savedSchedule));
    }
  }, []);

  useEffect(() => {
    if (Object.keys(schedule).length > 0) {
      localStorage.setItem('workoutSchedule', JSON.stringify(schedule));
    }
  }, [schedule]);

  const addExercise = () => {
    if (!newExercise.name.trim()) return;

    const exercise: Exercise = {
      id: Date.now().toString(),
      name: newExercise.name,
      completed: false
    };

    if (useTime) {
      exercise.duration = newExercise.duration;
    } else {
      exercise.sets = newExercise.sets;
      exercise.reps = newExercise.reps;
    }

    setSchedule(prev => ({
      ...prev,
      [selectedDay]: {
        exercises: [...(prev[selectedDay]?.exercises || []), exercise]
      }
    }));

    setNewExercise({ name: '', sets: 3, reps: 10, duration: 30 });
    setIsAddingExercise(false);
    setUseTime(false);
  };

  const removeExercise = (day: string, exerciseId: string) => {
    setSchedule(prev => ({
      ...prev,
      [day]: {
        exercises: prev[day].exercises.filter(e => e.id !== exerciseId)
      }
    }));
  };

  const toggleExerciseComplete = (day: string, exerciseId: string) => {
    setSchedule(prev => ({
      ...prev,
      [day]: {
        exercises: prev[day].exercises.map(e =>
          e.id === exerciseId ? { ...e, completed: !e.completed } : e
        )
      }
    }));
  };

  const clearDay = (day: string) => {
    setSchedule(prev => {
      const newSchedule = { ...prev };
      delete newSchedule[day];
      return newSchedule;
    });
  };

  const clearAllProgress = () => {
    setSchedule(prev => {
      const newSchedule = { ...prev };
      Object.keys(newSchedule).forEach(day => {
        newSchedule[day].exercises = newSchedule[day].exercises.map(e => ({
          ...e,
          completed: false
        }));
      });
      return newSchedule;
    });
  };

  const getTotalExercises = (day: string) => {
    return schedule[day]?.exercises.length || 0;
  };

  const getCompletedExercises = (day: string) => {
    return schedule[day]?.exercises.filter(e => e.completed).length || 0;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 pb-20">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">💪 Workout Planner</h1>
          <p className="text-gray-600 text-sm">Plan your weekly fitness routine</p>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-4 mb-6 no-scrollbar">
          {DAYS.map(day => {
            const total = getTotalExercises(day);
            const completed = getCompletedExercises(day);
            return (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`flex-shrink-0 px-4 py-3 rounded-xl font-semibold transition-all ${
                  selectedDay === day
                    ? 'bg-indigo-600 text-white shadow-lg scale-105'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className="text-sm">{day.slice(0, 3)}</div>
                {total > 0 && (
                  <div className="text-xs mt-1 opacity-80">
                    {completed}/{total}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">{selectedDay}</h2>
            {schedule[selectedDay]?.exercises.length > 0 && (
              <button
                onClick={() => clearDay(selectedDay)}
                className="text-red-600 text-sm hover:text-red-700"
              >
                Clear
              </button>
            )}
          </div>

          {schedule[selectedDay]?.exercises.length > 0 ? (
            <div className="space-y-3 mb-4">
              {schedule[selectedDay].exercises.map(exercise => (
                <div
                  key={exercise.id}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    exercise.completed
                      ? 'bg-green-50 border-green-300'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleExerciseComplete(selectedDay, exercise.id)}
                      className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center mt-1 ${
                        exercise.completed
                          ? 'bg-green-500 border-green-500'
                          : 'border-gray-300 hover:border-green-500'
                      }`}
                    >
                      {exercise.completed && (
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                    <div className="flex-1">
                      <div className={`font-semibold ${exercise.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                        {exercise.name}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {exercise.duration
                          ? `${exercise.duration} minutes`
                          : `${exercise.sets} sets × ${exercise.reps} reps`}
                      </div>
                    </div>
                    <button
                      onClick={() => removeExercise(selectedDay, exercise.id)}
                      className="text-red-500 hover:text-red-700 flex-shrink-0"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">🏋️</div>
              <p>No exercises planned for {selectedDay}</p>
            </div>
          )}

          {!isAddingExercise ? (
            <button
              onClick={() => setIsAddingExercise(true)}
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
            >
              + Add Exercise
            </button>
          ) : (
            <div className="space-y-3 p-4 bg-gray-50 rounded-xl">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Exercise</label>
                <input
                  type="text"
                  list="exercise-suggestions"
                  value={newExercise.name}
                  onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter exercise name"
                  autoFocus
                />
                <datalist id="exercise-suggestions">
                  {DEFAULT_EXERCISES.map(ex => (
                    <option key={ex} value={ex} />
                  ))}
                </datalist>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="useTime"
                  checked={useTime}
                  onChange={(e) => setUseTime(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
                <label htmlFor="useTime" className="text-sm text-gray-700">
                  Use time instead of sets/reps
                </label>
              </div>

              {useTime ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
                  <input
                    type="number"
                    value={newExercise.duration}
                    onChange={(e) => setNewExercise({ ...newExercise, duration: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    min="1"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sets</label>
                    <input
                      type="number"
                      value={newExercise.sets}
                      onChange={(e) => setNewExercise({ ...newExercise, sets: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      min="1"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Reps</label>
                    <input
                      type="number"
                      value={newExercise.reps}
                      onChange={(e) => setNewExercise({ ...newExercise, reps: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      min="1"
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={addExercise}
                  className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Add
                </button>
                <button
                  onClick={() => {
                    setIsAddingExercise(false);
                    setNewExercise({ name: '', sets: 3, reps: 10, duration: 30 });
                    setUseTime(false);
                  }}
                  className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {Object.keys(schedule).some(day => schedule[day].exercises.some(e => e.completed)) && (
          <button
            onClick={clearAllProgress}
            className="w-full py-3 bg-white text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors shadow-lg"
          >
            Reset All Progress
          </button>
        )}
      </div>

      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
