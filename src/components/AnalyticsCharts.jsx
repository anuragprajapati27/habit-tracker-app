import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const habitColors = [
  "#6366f1",
  "#f59e0b",
  "#06b6d4",
  "#a855f7",
  "#10b981",
  "#ef4444",
];

function AnalyticsCharts({ habits, completed, year, month, currentDay }) {
  // For historical months, currentDay should represent the full month.
  // Clamp only to the actual number of days in the selected month.
  const daysInSelectedMonth = new Date(year, month + 1, 0).getDate();
  const daysToShow = Math.min(currentDay, daysInSelectedMonth);

  const growthData = [];

  for (let day = 1; day <= daysToShow; day++) {
    const row = { day: `Day ${day}` };

    let total = 0;

    habits.forEach((habit) => {
      const key = `${habit.id}-${year}-${month}-${day}`;
      const value = completed[key] ? 100 : 0;

      row[habit.id] = value;
      total += value;
    });

    row.combined =
      habits.length > 0
        ? Math.round(total / habits.length)
        : 0;

    growthData.push(row);
  }

  // ===============================
// WEEKLY PERFORMANCE
// ===============================

const weeklyData = [];

const totalWeeks = Math.ceil(daysToShow / 7);

for (let week = 1; week <= totalWeeks; week++) {
  const startDay = (week - 1) * 7 + 1;
  const endDay = Math.min(week * 7, daysToShow);

  let completedCount = 0;
  let possibleCount = 0;

  habits.forEach((habit) => {
    for (let day = startDay; day <= endDay; day++) {
      const key = `${habit.id}-${year}-${month}-${day}`;

      possibleCount++;

      if (completed[key]) {
        completedCount++;
      }
    }
  });

  const progress =
    possibleCount > 0
      ? Math.round((completedCount / possibleCount) * 100)
      : 0;

  weeklyData.push({
    week: `Week ${week}`,
    progress,
  });
}

// ===============================
// AVERAGE GROWTH
// ===============================

const averageGrowthData = weeklyData.map((week) => {
  return {
    week: week.week,
    average: week.progress,
  };
});

// ===============================
// STREAK HISTORY
// ===============================

const streakData = [];

let streak = 0;

for (let day = 1; day <= daysToShow; day++) {
  let allCompleted = true;

  habits.forEach((habit) => {
    const key = `${habit.id}-${year}-${month}-${day}`;

    if (!completed[key]) {
      allCompleted = false;
    }
  });

  if (allCompleted) {
    streak++;
  } else {
    streak = 0;
  }

  streakData.push({
    day: `Day ${day}`,
    streak,
  });
}
// ===============================
// COMPLETION OVERVIEW
// ===============================

let totalCompleted = 0;
let totalPossible = habits.length * daysToShow;

habits.forEach((habit) => {
  for (let day = 1; day <= daysToShow; day++) {
    const key = `${habit.id}-${year}-${month}-${day}`;

    if (completed[key]) {
      totalCompleted++;
    }
  }
});

const completionData = [
  {
    name: "Completed",
    value: totalCompleted,
  },
  {
    name: "Missed",
    value: Math.max(totalPossible - totalCompleted, 0),
  },
];
// ===============================
// CALENDAR HEATMAP DATA
// ===============================

const heatmapData = [];

for (let day = 1; day <= daysInSelectedMonth; day++) {
  let completedCount = 0;

  habits.forEach((habit) => {
    const key = `${habit.id}-${year}-${month}-${day}`;

    if (completed[key]) {
      completedCount++;
    }
  });

  const percentage =
    habits.length > 0
      ? Math.round((completedCount / habits.length) * 100)
      : 0;

  heatmapData.push({
  day,
  completed: completedCount,
  total: habits.length,
  percentage,
  weekday: new Date(year, month, day).getDay(),

  habits: habits.map((habit) => {
    const key = `${habit.id}-${year}-${month}-${day}`;

    return {
      name: habit.name,
      completed: !!completed[key],
    };
  }),
});
}

  const comparisonData = habits.map((habit) => {
    let completedDays = 0;
    let missedDays = 0;

    for (let day = 1; day <= daysToShow; day++) {
      const key = `${habit.id}-${year}-${month}-${day}`;

      if (completed[key]) {
  completedDays++;
} else {
  missedDays++;
}
    }

    const progress =
      currentDay > 0
        ? Math.round((completedDays / currentDay) * 100)
        : 0;

    return {
  habit: habit.name,
  progress,
  completed: completedDays,
  missed: missedDays,
};
  });

  return (
    <div className="analytics-charts">

      <div className="chart-card large-chart">
        <div className="chart-header">
          <div>
            <h3>Habit Growth</h3>
            <p>
              Individual habits and combined performance
            </p>
          </div>

          <span className="chart-badge">
  {new Date(year, month, 1).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })}
  {" – "}
  {new Date(year, month, daysToShow).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })}
</span>
        </div>

        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={growthData}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="day"
                tick={{ fontSize: 11 }}
              />

              <YAxis
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />

              <Tooltip
                formatter={(value) => `${value}%`}
              />

              {habits.map((habit, index) => (
                <Line
                  key={habit.id}
                  type="monotone"
                  dataKey={habit.id}
                  name={habit.name}
                  stroke={
                    habitColors[index % habitColors.length]
                  }
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  activeDot={{ r: 6 }}
                />
              ))}

              <Line
                type="monotone"
                dataKey="combined"
                name="Combined Average"
                stroke="#111827"
                strokeWidth={4}
                dot={false}
                strokeDasharray="6 5"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* =========================
    WEEKLY PERFORMANCE
========================= */}

<div className="chart-card">
  <div className="chart-header">
    <div>
      <h3>Weekly Performance</h3>
      <p>Completion rate by week</p>
    </div>

    <span className="chart-badge">
  Through{" "}
  {new Date(year, month, daysToShow).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })}
</span>
  </div>

  <div className="chart-container">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={weeklyData}>
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
        />

        <XAxis
          dataKey="week"
          tick={{ fontSize: 11 }}
        />

        <YAxis
          domain={[0, 100]}
          tickFormatter={(value) => `${value}%`}
        />

        <Tooltip
          formatter={(value) => `${value}%`}
        />

        <Bar
          dataKey="progress"
          name="Performance"
          fill="#6366f1"
          radius={[8, 8, 0, 0]}
          barSize={32}
        />
      </BarChart>
    </ResponsiveContainer>
  </div>
</div>

{/* =========================
    COMPLETION OVERVIEW
========================= */}

<div className="chart-card">
  <div className="chart-header">
    <div>
      <h3>Completion Overview</h3>
      <p>Completed vs missed available days</p>
    </div>

    <span className="chart-badge">
  {new Date(year, month, daysToShow).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })}
</span>
  </div>

  <div className="chart-container">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={completionData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={65}
          outerRadius={95}
          paddingAngle={4}
          label={({ name, percent }) =>
            `${name} ${(percent * 100).toFixed(0)}%`
          }
        >
          {completionData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={index === 0 ? "#6366f1" : "#e5e7eb"}
            />
          ))}
        </Pie>

        <Tooltip
          formatter={(value, name) => [
            value,
            name,
          ]}
        />
      </PieChart>
    </ResponsiveContainer>
  </div>
</div>

{/* =========================
    CALENDAR HEATMAP
========================= */}

<div className="chart-card">
  <div className="chart-header">
    <div>
      <h3>Calendar Heatmap</h3>
      <p>Daily habit completion</p>
    </div>

    <span className="chart-badge">
  {new Date(year, month, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  })}
</span>
  </div>

  <div
  style={{
    display: "grid",
    gridTemplateColumns: "repeat(7, 1fr)",
    gap: "8px",
    padding: "20px",
  }}
>
  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
    (day) => (
      <div
        key={day}
        style={{
          textAlign: "center",
          fontSize: "11px",
          fontWeight: "600",
          color: "#6b7280",
          paddingBottom: "4px",
        }}
      >
        {day}
      </div>
    )
  )}

  {heatmapData.length > 0 &&
    Array.from({
      length: heatmapData[0].weekday,
    }).map((_, index) => (
      <div key={`empty-${index}`} />
    ))}

  {heatmapData.map((item) => (
  <div
    key={item.day}
    style={{
      position: "relative",
      aspectRatio: "1",
    }}
    className="heatmap-cell-wrapper"
  >
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: "8px",
        background:
          item.day > daysToShow
            ? "#e5e7eb"
            : item.percentage === 100
            ? "#22c55e"
            : item.percentage >= 50
            ? "#facc15"
            : item.percentage > 0
            ? "#fb923c"
            : "#ef4444",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "12px",
        fontWeight: "600",
        color:
          item.day > daysToShow
            ? "#9ca3af"
            : "#ffffff",
        cursor:
          item.day > daysToShow
            ? "default"
            : "pointer",
      }}
    >
      {item.day}
    </div>

    {/* Hover Tooltip */}
    <div
      className="heatmap-tooltip"
      style={{
        position: "absolute",
        bottom: "calc(100% + 8px)",
        left: "50%",
        transform: "translateX(-50%)",
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "10px",
        padding: "10px 12px",
        minWidth: "170px",
        boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
        zIndex: 100,
        display: "none",
        pointerEvents: "none",
      }}
    >
      <div
  style={{
    fontWeight: "700",
    marginBottom: "5px",
  }}
>
  {new Date(year, month, item.day).toLocaleDateString("en-US", {
  month: "long",
  day: "numeric",
})}
</div>

{item.day > daysToShow ? (
  <div
    style={{
      fontSize: "12px",
      color: "#6b7280",
      marginTop: "6px",
    }}
  >
    🔒 Future date
    <br />
    Not available yet
  </div>
) : (
  <>
    <div
      style={{
        fontSize: "12px",
        color: "#6b7280",
        marginBottom: "8px",
      }}
    >
      {item.completed} / {item.total} habits completed
      {" "}({item.percentage}%)
    </div>

    {item.habits.map((habit) => (
      <div
        key={habit.name}
        style={{
          fontSize: "12px",
          marginTop: "4px",
        }}
      >
        {habit.completed ? "✓" : "✗"} {habit.name}
      </div>
    ))}
  </>
)}
    </div>
  </div>
))}
</div>

  <div
    style={{
      display: "flex",
      justifyContent: "center",
      gap: "16px",
      paddingBottom: "16px",
      fontSize: "12px",
    }}
  >
    <span>🟩 100%</span>
    <span>🟨 50%+</span>
    <span>🟧 Partial</span>
    <span>🟥 Missed</span>
  </div>
</div>



      <div className="chart-card">
        <div className="chart-header">
          <div>
            <h3>Habit Comparison</h3>
            <p>
              Completion rate for available days
            </p>
          </div>
        </div>

        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={comparisonData}
              layout="vertical"
              margin={{
                top: 5,
                right: 25,
                left: 10,
                bottom: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
              />

              <XAxis
                type="number"
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />

              <YAxis
                type="category"
                dataKey="habit"
                width={80}
                tick={{ fontSize: 11 }}
              />

              <Tooltip
  content={({ active, payload }) => {
    if (!active || !payload || !payload.length) {
      return null;
    }

    const data = payload[0].payload;

    return (
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "10px",
          padding: "12px 14px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        }}
      >
        <strong>{data.habit}</strong>

        <div>Completion: {data.progress}%</div>

        <div>Completed: {data.completed} days</div>

        <div>Missed: {data.missed} days</div>
      </div>
    );
  }}
/>

              <Bar
                dataKey="progress"
                name="Completion"
                fill="#6366f1"
                radius={[0, 8, 8, 0]}
                barSize={22}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      {/* =========================
    AVERAGE GROWTH
========================= */}

<div className="chart-card">
  <div className="chart-header">
    <div>
      <h3>Average Growth</h3>
      <p>Average performance across all habits</p>
    </div>

    <span className="chart-badge">
  Through{" "}
  {new Date(year, month, daysToShow).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })}
</span>
  </div>

  <div className="chart-container">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={averageGrowthData}>
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
        />

        <XAxis
          dataKey="week"
          tick={{ fontSize: 11 }}
        />

        <YAxis
          domain={[0, 100]}
          tickFormatter={(value) => `${value}%`}
        />

        <Tooltip
          formatter={(value) => `${value}%`}
        />

        <Line
          type="monotone"
          dataKey="average"
          name="Average Growth"
          stroke="#6366f1"
          strokeWidth={3}
          dot={{ r: 4 }}
          activeDot={{ r: 7 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
</div>
{/* STREAK HISTORY */}

<div className="chart-card">
  <div className="chart-header">
    <div>
      <h3>Streak History</h3>
      <p>Your consecutive completion streak</p>
    </div>

    <span className="chart-badge">
  {new Date(year, month, daysToShow).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })}
</span>
  </div>

  <div className="chart-container">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={streakData}>
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
        />

        <XAxis
          dataKey="day"
          tick={{ fontSize: 11 }}
        />

        <YAxis
          allowDecimals={false}
        />

        <Tooltip
          formatter={(value) => `${value} days`}
        />

        <Line
          type="monotone"
          dataKey="streak"
          name="Streak"
          stroke="#f59e0b"
          strokeWidth={3}
          dot={{ r: 4 }}
          activeDot={{ r: 7 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
</div>
    </div>

    
    
  );
}

export default AnalyticsCharts;