export function StatsBar({ stats }) {
  const items = [
    { label: "Todo", value: stats.todoCount },
    { label: "Completed", value: stats.completedCount },
    { label: "Today", value: stats.todayCount },
    { label: "Overdue", value: stats.overdueCount }
  ];

  return (
    <dl className="stats-bar" aria-label="Task statistics">
      {items.map((item) => (
        <div className="stats-item" key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
