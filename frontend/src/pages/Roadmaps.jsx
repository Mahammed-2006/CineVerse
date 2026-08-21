import React, { useState, useEffect } from 'react';
import { roadmapsAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const Roadmaps = () => {
  const navigate = useNavigate();
  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoadmaps();
  }, []);

  const fetchRoadmaps = async () => {
    try {
      const response = await roadmapsAPI.getRoadmaps();
      setRoadmaps(response.data);
    } catch (error) {
      console.error('Error fetching roadmaps:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMilestoneToggle = async (roadmapId, milestoneIndex, currentCompleted) => {
    try {
      await roadmapsAPI.updateMilestone(roadmapId, {
        milestone_index: milestoneIndex,
        completed: !currentCompleted,
      });
      fetchRoadmaps();
    } catch (error) {
      console.error('Error updating milestone:', error);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900">
      <nav className="bg-zinc-900 shadow-lg border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-zinc-400 hover:text-emerald-700"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-violet-800 mb-6">Learning Roadmaps</h1>

        {roadmaps.length > 0 ? (
          <div className="space-y-6">
            {roadmaps.map((roadmap) => (
              <div key={roadmap.id} className="bg-zinc-900 rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-zinc-100">{roadmap.language}</h2>
                    <p className="text-sm text-zinc-500">Generated on {new Date(roadmap.generated_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-zinc-400">Progress</p>
                    <p className="text-xl font-bold text-violet-600">
                      {roadmap.milestones.filter(m => m.completed).length} / {roadmap.milestones.length}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {roadmap.milestones.map((milestone, idx) => (
                    <div
                      key={idx}
                      className={`border-l-4 pl-4 py-2 ${milestone.completed ? 'border-violet-500 bg-emerald-50' : 'border-gray-300'}`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={milestone.completed}
                          onChange={() => handleMilestoneToggle(roadmap.id, idx, milestone.completed)}
                          className="mt-1 w-5 h-5 text-violet-600"
                        />
                        <div className="flex-1">
                          <h3 className={`font-semibold ${milestone.completed ? 'text-green-700 line-through' : 'text-zinc-100'}`}>
                            {milestone.topic}
                          </h3>
                          <p className="text-sm text-zinc-400 mt-1">{milestone.description}</p>
                          <p className="text-xs text-zinc-500 mt-1">Estimated: {milestone.estimated_days} days</p>
                          <p className="text-sm text-fuchsia-600 mt-2">Practice: {milestone.practice_suggestion}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-zinc-900 rounded-lg shadow p-12 text-center">
            <p className="text-zinc-500 text-lg">No roadmaps yet. Submit some code as a beginner to generate a personalized learning roadmap!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Roadmaps;
