export default function AchievementPopup({
  achievement,
}) {
  if (!achievement) return null;

  return (
    <div className="fixed bottom-5 right-5 bg-yellow-500 text-black p-5 rounded-2xl shadow-xl z-50">
      <h2 className="font-bold text-xl">
        🏆 Achievement Unlocked!
      </h2>

      <p className="mt-2">
        {achievement}
      </p>
    </div>
  );
}