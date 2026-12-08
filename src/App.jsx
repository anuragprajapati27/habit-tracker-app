import { useState, useMemo, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { App as CapacitorApp } from "@capacitor/app";
import "./App.css";
import AnalyticsCharts from "./components/AnalyticsCharts";

const initialHabits = [
  { id: 1, name: "Study", icon: "📚", category: "Learning" },
  { id: 2, name: "Exercise", icon: "🏃", category: "Fitness" },
  { id: 3, name: "Drink Water", icon: "💧", category: "Health" },
  { id: 4, name: "Reading", icon: "📖", category: "Personal" },
];

function MonthSelector({
  currentYear,
  currentMonth,
  selectedYear,
  selectedMonth,
  monthOptions,
  isOpen,
  onToggle,
  onSelect,
}) {
  const selectedLabel = new Date(selectedYear, selectedMonth, 1).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });
  const selectorRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const [menuPosition, setMenuPosition] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setMenuPosition(null);
      return;
    }

    const updatePosition = () => {
      const button = buttonRef.current;
      if (!button) return;
      const rect = button.getBoundingClientRect();
      const width = Math.min(220, window.innerWidth - 24);
      const gap = 8;
      const pad = 12;
      let left = rect.left;
      left = Math.max(pad, Math.min(left, window.innerWidth - width - pad));
      let top = rect.bottom + gap;
      const estimatedHeight = Math.min(520, 12 * 44 + 55);
      if (top + estimatedHeight > window.innerHeight - pad) {
        top = Math.max(pad, rect.top - estimatedHeight - gap);
      }
      setMenuPosition({ top, left, width });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    const handleOutsidePointer = (event) => {
      const clickedButton = buttonRef.current?.contains(event.target);
      const clickedMenu = menuRef.current?.contains(event.target);
      if (!clickedButton && !clickedMenu) {
        onToggle();
      }
    };
    document.addEventListener("pointerdown", handleOutsidePointer);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("pointerdown", handleOutsidePointer);
    };
  }, [isOpen, onToggle]);

  return (
    <div ref={selectorRef} style={{ position: "relative" }}>
      <button
        ref={buttonRef}
        className="date-button"
        type="button"
        onClick={onToggle}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        📅 {selectedLabel}
        <span style={{ marginLeft: "7px", fontSize: "11px" }}>▾</span>
      </button>

      {isOpen && menuPosition && createPortal(
        <div
          ref={menuRef}
          role="listbox"
          style={{
            position: "fixed",
            top: `${menuPosition.top}px`,
            left: `${menuPosition.left}px`,
            width: `${menuPosition.width}px`,
            boxSizing: "border-box",
            padding: "7px",
            background: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "14px",
            boxShadow: "0 14px 32px rgba(15, 23, 42, 0.14)",
            zIndex: 10000,
          }}
        >
          <div
            style={{
              padding: "7px 9px 6px",
              fontSize: "10px",
              fontWeight: 800,
              color: "#6b7280",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            Last 12 months
          </div>

          <div style={{ display: "grid", gap: "3px" }}>
            {monthOptions.map((item) => {
              const active = item.year === selectedYear && item.month === selectedMonth;
              const isCurrent = item.year === currentYear && item.month === currentMonth;

              return (
                <button
                  key={`${item.year}-${item.month}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => onSelect(item.year, item.month)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                    padding: "9px 10px",
                    border: active ? "1px solid #d9d6ff" : "1px solid transparent",
                    borderRadius: "10px",
                    background: active ? "#f4f2ff" : "transparent",
                    color: active ? "#5148c7" : "#374151",
                    fontSize: "12px",
                    fontWeight: active ? 700 : 600,
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <span>{item.label}</span>
                  {isCurrent && (
                    <span
                      style={{
                        fontSize: "9px",
                        fontWeight: 800,
                        color: "#15803d",
                        background: "#dcfce7",
                        borderRadius: "999px",
                        padding: "4px 7px",
                      }}
                    >
                      Current
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

function App() {
  const [currentDate, setCurrentDate] = useState(() => new Date());

useEffect(() => {
  const interval = setInterval(() => {
    setCurrentDate(new Date());
  }, 60000);

  return () => clearInterval(interval);
}, []);

const today = currentDate;
const currentYear = today.getFullYear();
const currentMonth = today.getMonth();
const currentDay = today.getDate();

  const [selectedMonth, setSelectedMonth] = useState(() => ({
    year: currentYear,
    month: currentMonth,
  }));
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const followingCurrentMonthRef = useRef(true);

  useEffect(() => {
    if (followingCurrentMonthRef.current) {
      setSelectedMonth({ year: currentYear, month: currentMonth });
    }
  }, [currentYear, currentMonth]);

  const monthOptions = useMemo(() => {
    return Array.from({ length: 12 }, (_, index) => {
      const date = new Date(currentYear, currentMonth - index, 1);
      return {
        year: date.getFullYear(),
        month: date.getMonth(),
        label: date.toLocaleString("en-US", {
          month: "long",
          year: "numeric",
        }),
      };
    });
  }, [currentYear, currentMonth]);

  const viewYear = selectedMonth.year;
  const viewMonth = selectedMonth.month;
  const isCurrentMonth = viewYear === currentYear && viewMonth === currentMonth;
  const viewDaysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const viewLastDay = isCurrentMonth ? currentDay : viewDaysInMonth;
  const viewMonthName = new Date(viewYear, viewMonth, 1).toLocaleString("en-US", {
    month: "long",
  });

  const selectMonth = (year, month) => {
    followingCurrentMonthRef.current = year === currentYear && month === currentMonth;
    setSelectedMonth({ year, month });
    setShowMonthPicker(false);
  };
  const [activePage, setActivePage] = useState("Dashboard");

    const pages = [
    "Dashboard",
    "Habits",
    "Calendar",
    "Analytics",
    "Settings",
  ];

    useEffect(() => {
    const backListener = CapacitorApp.addListener("backButton", () => {
      setActivePage((currentPage) => {
        const currentIndex = pages.indexOf(currentPage);

        if (currentIndex <= 0) {
          CapacitorApp.exitApp();
          return currentPage;
        }

        return pages[currentIndex - 1];
      });
    });

    return () => {
      backListener.then((listener) => listener.remove());
    };
  }, []);

const [showHabitModal, setShowHabitModal] = useState(false);
const [editingHabit, setEditingHabit] = useState(null);
const [habitName, setHabitName] = useState("");
const [habitIcon, setHabitIcon] = useState("⭐");
const [habitCategory, setHabitCategory] = useState("Personal");

  const [habits, setHabits] = useState(() => {
  const savedHabits = localStorage.getItem("habits");

  return savedHabits
    ? JSON.parse(savedHabits)
    : initialHabits;
});
  const [completed, setCompleted] = useState(() => {
  const savedCompleted = localStorage.getItem("habitCompleted");

  return savedCompleted
    ? JSON.parse(savedCompleted)
    : {};
});

  const monthIndex = (year, month) => year * 12 + month;

  const isHabitActiveOnDate = (habit, year, month, day) => {
    const currentDate = new Date(year, month, day);

    const createdDate =
      Number.isInteger(habit.createdYear) && Number.isInteger(habit.createdMonth)
        ? new Date(
            habit.createdYear,
            habit.createdMonth,
            Number.isInteger(habit.createdDay) ? habit.createdDay : 1
          )
        : null;

    if (createdDate && currentDate < createdDate) return false;

    const deletedDate =
      Number.isInteger(habit.deletedYear) && Number.isInteger(habit.deletedMonth)
        ? new Date(
            habit.deletedYear,
            habit.deletedMonth,
            Number.isInteger(habit.deletedDay) ? habit.deletedDay : 1
          )
        : null;

    if (deletedDate && currentDate >= deletedDate) return false;

    return true;
  };

  const getHabitsActiveOnDate = (year, month, day) =>
    habits.filter((habit) => isHabitActiveOnDate(habit, year, month, day));

  const viewHabits = useMemo(() => {
    const selectedIndex = monthIndex(viewYear, viewMonth);

    return habits.filter((habit) => {
      const createdIndex =
        Number.isInteger(habit.createdYear) && Number.isInteger(habit.createdMonth)
          ? monthIndex(habit.createdYear, habit.createdMonth)
          : -Infinity;

      const deletedIndex =
        Number.isInteger(habit.deletedYear) && Number.isInteger(habit.deletedMonth)
          ? monthIndex(habit.deletedYear, habit.deletedMonth)
          : Infinity;

      return selectedIndex >= createdIndex && selectedIndex < deletedIndex;
    });
  }, [habits, viewYear, viewMonth]);

  const activeHabits = useMemo(
    () =>
      habits.filter(
        (habit) =>
          !Number.isInteger(habit.deletedYear) ||
          !Number.isInteger(habit.deletedMonth)
      ),
    [habits]
  );
const [deletedHabit, setDeletedHabit] = useState(null);
const [showDeleteModal, setShowDeleteModal] = useState(false);
const [habitToDelete, setHabitToDelete] = useState(null);
const [hoveredCalendarDay, setHoveredCalendarDay] = useState(null);
const [calendarTooltipPosition, setCalendarTooltipPosition] = useState(null);
const calendarDayRefs = useRef({});

const updateCalendarTooltipPosition = (day) => {
  const cell = calendarDayRefs.current[day];
  if (!cell) return;
  const rect = cell.getBoundingClientRect();
  const width = 226;
  const gap = 10;
  const pad = 12;
  const estimatedHeight = Math.max(150, 58 + viewHabits.length * 25);
  let left = rect.left + rect.width / 2 - width / 2;
  left = Math.max(pad, Math.min(left, window.innerWidth - width - pad));
  let top = rect.top - estimatedHeight - gap;
  if (top < pad) top = rect.bottom + gap;
  top = Math.max(pad, Math.min(top, window.innerHeight - estimatedHeight - pad));
  setCalendarTooltipPosition({ top, left });
};

useEffect(() => {
  if (hoveredCalendarDay == null) {
    setCalendarTooltipPosition(null);
    return;
  }
  const update = () => updateCalendarTooltipPosition(hoveredCalendarDay);
  requestAnimationFrame(update);
  window.addEventListener("resize", update);
  window.addEventListener("scroll", update, true);
  return () => {
    window.removeEventListener("resize", update);
    window.removeEventListener("scroll", update, true);
  };
}, [hoveredCalendarDay, viewYear, viewMonth, viewHabits.length]);


const [selectedWeekDay, setSelectedWeekDay] = useState(null);
const [weekTooltipPosition, setWeekTooltipPosition] = useState(null);
const weekDayRefs = useRef({});

const updateWeekTooltipPosition = (weekDayKey) => {
  const card = weekDayRefs.current[weekDayKey];
  if (!card) return;
  const rect = card.getBoundingClientRect();
  const width = 230;
  const gap = 10;
  const pad = 12;
  let left = rect.left + rect.width / 2 - width / 2;
  left = Math.max(pad, Math.min(left, window.innerWidth - width - pad));
  let top = rect.bottom + gap;
  const estimatedHeight = 300;
  if (top + estimatedHeight > window.innerHeight - pad) {
    top = Math.max(pad, rect.top - estimatedHeight - gap);
  }
  setWeekTooltipPosition({ top, left });
};

const selectWeekDay = (weekDayKey) => {
  if (selectedWeekDay === weekDayKey) {
    setSelectedWeekDay(null);
    return;
  }

  setSelectedWeekDay(weekDayKey);
  requestAnimationFrame(() => updateWeekTooltipPosition(weekDayKey));
};

// Close the weekly tooltip whenever the user clicks anywhere
// other than one of the weekly day cards.
useEffect(() => {
  if (!selectedWeekDay) return;

  const handleOutsideClick = (event) => {
    const clickedDayCard = event.target.closest?.(".weekly-day-card");
    if (!clickedDayCard) {
      setSelectedWeekDay(null);
      setWeekTooltipPosition(null);
    }
  };

  document.addEventListener("pointerdown", handleOutsideClick);
  return () => {
    document.removeEventListener("pointerdown", handleOutsideClick);
  };
}, [selectedWeekDay]);

useEffect(() => {
  if (!selectedWeekDay) {
    setWeekTooltipPosition(null);
    return;
  }
  const update = () => updateWeekTooltipPosition(selectedWeekDay);
  update();
  window.addEventListener("resize", update);
  window.addEventListener("scroll", update, true);
  return () => {
    window.removeEventListener("resize", update);
    window.removeEventListener("scroll", update, true);
  };
}, [selectedWeekDay]);

const getWeekTooltipStyle = (index) => {
  if (index <= 1) {
    return {
      left: "0",
      transform: "translateX(0)",
    };
  }

  if (index >= 5) {
    return {
      left: "auto",
      right: "0",
      transform: "translateX(0)",
    };
  }

  return {
    left: "50%",
    transform: "translateX(-50%)",
  };
};



useEffect(() => {
  if (!deletedHabit) return;

  const timer = setTimeout(() => {
    setDeletedHabit(null);
  }, 5000);

  return () => clearTimeout(timer);
}, [deletedHabit]);

useEffect(() => {
  localStorage.setItem(
    "habitCompleted",
    JSON.stringify(completed)
  );
}, [completed]);

useEffect(() => {
  localStorage.setItem(
    "habits",
    JSON.stringify(habits)
  );
}, [habits]);

  const monthName = viewMonthName;
  const daysInMonth = viewDaysInMonth;

  const toggleHabit = (habitId, day) => {
    // Only the real current month is editable.
    if (!isCurrentMonth || day > currentDay) return;

    const key = `${habitId}-${viewYear}-${viewMonth}-${day}`;

    setCompleted((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const toggleCurrentHabit = (habitId, day = currentDay) => {
    if (day > currentDay) return;
    const key = `${habitId}-${currentYear}-${currentMonth}-${day}`;
    setCompleted((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const addHabit = () => {
  const name = window.prompt("Enter habit name:");

  if (!name || !name.trim()) return;

  const icon = window.prompt("Enter habit icon:", "⭐") || "⭐";
  const category =
    window.prompt("Enter category:", "Personal") || "Personal";

  const newHabit = {
    id: Date.now(),
    name: name.trim(),
    icon,
    category,
    createdYear: currentYear,
    createdMonth: currentMonth,
    createdDay: currentDay,
  };

  setHabits((prev) => [...prev, newHabit]);
};

const editHabit = (habit) => {
  const name = window.prompt("Edit habit name:", habit.name);

  if (!name || !name.trim()) return;

  const icon =
    window.prompt("Edit habit icon:", habit.icon) || habit.icon;

  const category =
    window.prompt("Edit category:", habit.category) || habit.category;

  setHabits((prev) =>
    prev.map((item) =>
      item.id === habit.id
        ? {
            ...item,
            name: name.trim(),
            icon,
            category,
          }
        : item
    )
  );
};

const deleteHabit = (habitId) => {
  const habit = habits.find((item) => item.id === habitId);

  if (!habit) return;

  setHabitToDelete(habit);
  setShowDeleteModal(true);
};

const confirmDeleteHabit = () => {
  if (!habitToDelete) return;

  const habit = habitToDelete;

  setDeletedHabit({ habit });

  // Keep the habit + every completion record.
  // The month filter below hides it from the deletion month onward.
  setHabits((prev) =>
    prev.map((item) =>
      item.id === habit.id
        ? {
            ...item,
            deletedYear: currentYear,
            deletedMonth: currentMonth,
            deletedDay: currentDay,
          }
        : item
    )
  );

  setShowDeleteModal(false);
  setHabitToDelete(null);
};

  const getProgress = (habitId) => {
    let completedDays = 0;
    let activeDays = 0;

    const habit = habits.find((item) => item.id === habitId);
    if (!habit) return 0;

    for (let day = 1; day <= viewLastDay; day++) {
      if (!isHabitActiveOnDate(habit, viewYear, viewMonth, day)) continue;

      activeDays++;
      const key = `${habitId}-${viewYear}-${viewMonth}-${day}`;
      if (completed[key]) completedDays++;
    }

    return activeDays === 0
      ? 0
      : Math.round((completedDays / activeDays) * 100);
  };

  const calculateCurrentStreak = () => {
    let streak = 0;

    const todayDate = new Date(currentYear, currentMonth, currentDay);

    for (
      let date = new Date(todayDate);
      ;
      date.setDate(date.getDate() - 1)
    ) {
      const year = date.getFullYear();
      const month = date.getMonth();
      const day = date.getDate();
      const habitsForDate = getHabitsActiveOnDate(year, month, day);

      if (habitsForDate.length === 0) break;

      const allCompleted = habitsForDate.every((habit) => {
        const key = `${habit.id}-${year}-${month}-${day}`;
        return completed[key] === true;
      });

      if (!allCompleted) break;

      streak++;
      if (streak > 1000) break;
    }

    return streak;
  };

const currentStreak = calculateCurrentStreak();

const calculateBestStreak = () => {
  const dates = Object.keys(completed)
    .map((key) => {
      const parts = key.split("-");
      if (parts.length < 4) return null;

      const day = Number(parts[parts.length - 1]);
      const month = Number(parts[parts.length - 2]);
      const year = Number(parts[parts.length - 3]);

      if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
        return null;
      }

      return new Date(year, month, day);
    })
    .filter(Boolean);

  if (dates.length === 0) return 0;

  const earliestDate = new Date(
    Math.min(...dates.map((date) => date.getTime()))
  );
  const todayDate = new Date(currentYear, currentMonth, currentDay);

  let bestStreak = 0;
  let streak = 0;

  for (
    let date = new Date(earliestDate);
    date <= todayDate;
    date.setDate(date.getDate() + 1)
  ) {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    const habitsForDate = getHabitsActiveOnDate(year, month, day);

    if (habitsForDate.length === 0) {
      streak = 0;
      continue;
    }

    const allCompleted = habitsForDate.every((habit) => {
      const key = `${habit.id}-${year}-${month}-${day}`;
      return completed[key] === true;
    });

    if (allCompleted) {
      streak++;
      bestStreak = Math.max(bestStreak, streak);
    } else {
      streak = 0;
    }
  }

  return bestStreak;
};

const bestStreak = calculateBestStreak();

const calculateGrowth = () => {
  if (viewLastDay === 0) return 0;

  let totalCompleted = 0;
  let totalPossible = 0;

  for (let day = 1; day <= viewLastDay; day++) {
    const habitsForDate = getHabitsActiveOnDate(viewYear, viewMonth, day);
    totalPossible += habitsForDate.length;

    habitsForDate.forEach((habit) => {
      const key = `${habit.id}-${viewYear}-${viewMonth}-${day}`;
      if (completed[key]) totalCompleted++;
    });
  }

  return totalPossible === 0
    ? 0
    : Number(((totalCompleted / totalPossible) * 100).toFixed(1));
};

const growth = calculateGrowth();



  const overallProgress = useMemo(() => {
    if (viewHabits.length === 0) return 0;

    const total = viewHabits.reduce(
      (sum, habit) => sum + getProgress(habit.id),
      0
    );

    return Math.round(total / viewHabits.length);
  }, [completed, viewHabits, viewYear, viewMonth]);

  const getStatus = (habitId, day) => {
    const habit = habits.find((item) => item.id === habitId);
    if (!habit || !isHabitActiveOnDate(habit, viewYear, viewMonth, day)) {
      return false;
    }

    const key = `${habitId}-${viewYear}-${viewMonth}-${day}`;
    return completed[key];
  };

  const getCurrentStatus = (habitId, day = currentDay) => {
    const habit = habits.find((item) => item.id === habitId);
    if (!habit || !isHabitActiveOnDate(habit, currentYear, currentMonth, day)) {
      return false;
    }

    const key = `${habitId}-${currentYear}-${currentMonth}-${day}`;
    return completed[key];
  };

  return (
    <div className="app">
      <style>{`
/* =========================================================
   HABITFLOW - PROFESSIONAL DASHBOARD POLISH
   ADD THIS AT THE END OF App.css

   IMPORTANT:
   - Existing JSX content is preserved.
   - Existing functionality is preserved.
   - Calendar/Habits/Analytics content is not redesigned here.
   - Glossy effect is intentionally subtle.
========================================================= */

/* ---------- Dashboard background ---------- */
.dashboard-app {
  background:
    radial-gradient(circle at 88% 4%, rgba(124, 92, 246, 0.045), transparent 24%),
    linear-gradient(180deg, #f8f9fd 0%, #f5f6fa 100%);
}

/* ---------- Dashboard heading ---------- */
.dashboard-app .topbar h2 {
  letter-spacing: -0.45px;
}

/* ---------- Date button ---------- */
.dashboard-app .date-button {
  box-shadow:
    0 7px 20px rgba(31, 41, 55, 0.055),
    inset 0 1px 0 rgba(255, 255, 255, 0.95);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.dashboard-app .date-button:hover {
  transform: translateY(-1px);
  box-shadow:
    0 10px 24px rgba(31, 41, 55, 0.075),
    inset 0 1px 0 rgba(255, 255, 255, 0.98);
}

/* ---------- Summary cards ---------- */
.dashboard-app .stats-grid .stat-card {
  position: relative;
  overflow: hidden;
  border-color: #e7e9f0;
  box-shadow:
    0 9px 24px rgba(31, 41, 55, 0.055),
    inset 0 1px 0 rgba(255, 255, 255, 0.95);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.dashboard-app .stats-grid .stat-card::before {
  content: "";
  position: absolute;
  left: 18px;
  right: 18px;
  top: 0;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255,255,255,0.95),
    transparent
  );
  pointer-events: none;
}

.dashboard-app .stats-grid .stat-card:hover {
  transform: translateY(-2px);
  box-shadow:
    0 13px 28px rgba(31, 41, 55, 0.075),
    inset 0 1px 0 rgba(255, 255, 255, 1);
}

/* Keep the main purple card glossy, but not overly dark */
.dashboard-app .stats-grid .stat-card.primary {
  background:
    radial-gradient(
      circle at 86% 10%,
      rgba(255,255,255,0.17),
      transparent 26%
    ),
    linear-gradient(135deg, #6d63e8 0%, #7658e7 55%, #8051d9 100%);
  box-shadow:
    0 13px 30px rgba(99, 91, 219, 0.20),
    inset 0 1px 0 rgba(255,255,255,0.22);
}

/* Small glass highlight only */
.dashboard-app .stats-grid .stat-card.primary::after {
  content: "";
  position: absolute;
  width: 150px;
  height: 45px;
  top: -24px;
  right: -30px;
  border-radius: 50%;
  background: rgba(255,255,255,0.075);
  transform: rotate(-12deg);
  pointer-events: none;
}

/* ---------- Stat icons ---------- */
.dashboard-app .stat-icon {
  box-shadow:
    0 4px 10px rgba(31, 41, 55, 0.045),
    inset 0 1px 0 rgba(255,255,255,0.9);
}

/* ---------- Weekly overview ----------
   Your existing inline styles remain; !important is used only
   where inline styles would otherwise block the visual polish.
--------------------------------------------------------- */
.dashboard-app section[style*="Your daily completion overview"] {
  background:
    radial-gradient(
      circle at 100% 0%,
      rgba(124, 92, 246, 0.055),
      transparent 25%
    ),
    #ffffff !important;
  border-color: #e5e7ef !important;
  box-shadow:
    0 9px 25px rgba(31, 41, 55, 0.055),
    inset 0 1px 0 rgba(255,255,255,0.98) !important;
}

/* ---------- Today's Habits cards ---------- */
.dashboard-app .habit-container .habit-card {
  position: relative;
  overflow: hidden;
  border-color: #e6e8ef;
  box-shadow:
    0 8px 22px rgba(31, 41, 55, 0.05),
    inset 0 1px 0 rgba(255,255,255,0.98);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.dashboard-app .habit-container .habit-card::before {
  content: "";
  position: absolute;
  left: 28px;
  right: 28px;
  top: 0;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(99, 91, 219, 0.16),
    transparent
  );
  pointer-events: none;
}

.dashboard-app .habit-container .habit-card:hover {
  transform: translateY(-1px);
  box-shadow:
    0 11px 26px rgba(31, 41, 55, 0.065),
    inset 0 1px 0 rgba(255,255,255,1);
}

/* ---------- Habit icon ---------- */
.dashboard-app .habit-container .habit-icon {
  box-shadow:
    0 5px 13px rgba(99, 91, 219, 0.07),
    inset 0 1px 0 rgba(255,255,255,0.95);
}

/* ---------- Today's completion button ----------
   Keep the existing colors/content; only add a very subtle shine.
--------------------------------------------------------- */
.dashboard-app .habit-container .habit-card > button.day {
  position: relative;
  overflow: hidden;
}

.dashboard-app .habit-container .habit-card > button.day::before {
  content: "";
  position: absolute;
  left: 7%;
  right: 7%;
  top: 1px;
  height: 1px;
  background: rgba(255,255,255,0.34);
  pointer-events: none;
}

/* ---------- Monthly progress bar ---------- */
.dashboard-app .habit-container .habit-card [style*="height: 7px"] {
  box-shadow: inset 0 1px 2px rgba(31, 41, 55, 0.055);
}

.dashboard-app .habit-container .habit-card [style*="height: 100%"] {
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.22);
}

/* ---------- Responsive safety ----------
   Do not alter the existing desktop layout; only prevent
   the dashboard cards from becoming cramped on small screens.
--------------------------------------------------------- */
@media (max-width: 850px) {
  .dashboard-app .habit-container .habit-card {
    grid-template-columns: 1fr !important;
  }

  .dashboard-app .habit-container .habit-card > button.day {
    width: 100% !important;
  }
}
/* =========================================================
   ADDITIONAL DASHBOARD UI POLISH
   - Content and functionality are unchanged.
   - Only visual presentation is improved.
========================================================= */

/* Dashboard page rhythm */
.dashboard-app {
  position: relative;
}

/* Make the dashboard feel layered without becoming glossy everywhere */
.dashboard-app .topbar {
  position: relative;
  margin-bottom: 8px;
}

.dashboard-app .topbar h2 {
  font-weight: 800;
  letter-spacing: -0.7px;
}

/* Section heading */
.dashboard-app .section-header {
  position: relative;
}

.dashboard-app .section-header h3 {
  font-weight: 800;
  letter-spacing: -0.35px;
}

.dashboard-app .section-header p {
  line-height: 1.5;
}

/* Weekly overview cards */
.dashboard-app .weekly-day-card {
  position: relative;
  overflow: hidden;
  transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease;
}

.dashboard-app .weekly-day-card::after {
  content: "";
  position: absolute;
  top: 0;
  left: 12%;
  right: 12%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.95), transparent);
  pointer-events: none;
}

.dashboard-app .weekly-day-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(31,41,55,.08) !important;
}

/* Today's habit cards */
.dashboard-app .dashboard-habit-card {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease;
}

.dashboard-app .dashboard-habit-card::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 8% 0%, rgba(117,108,230,.055), transparent 22%),
    linear-gradient(110deg, rgba(255,255,255,.65), transparent 42%);
  pointer-events: none;
  z-index: -1;
}

.dashboard-app .dashboard-habit-card::after {
  content: "";
  position: absolute;
  top: 0;
  left: 8%;
  right: 8%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.95), transparent);
  pointer-events: none;
}

.dashboard-app .dashboard-habit-card:hover {
  transform: translateY(-2px);
  border-color: #dddff0 !important;
  box-shadow: 0 12px 28px rgba(31,41,55,.075) !important;
}

/* Habit icon gets a small premium glow */
.dashboard-app .dashboard-habit-card .habit-icon {
  box-shadow:
    0 7px 18px rgba(99,91,219,.09),
    inset 0 1px 0 rgba(255,255,255,.95);
  transition: transform .2s ease, box-shadow .2s ease;
}

.dashboard-app .dashboard-habit-card:hover .habit-icon {
  transform: translateY(-1px) scale(1.02);
  box-shadow:
    0 9px 20px rgba(99,91,219,.13),
    inset 0 1px 0 rgba(255,255,255,1);
}

/* Completion button */
.dashboard-app .dashboard-complete-btn {
  position: relative;
  overflow: hidden;
  isolation: isolate;
}

.dashboard-app .dashboard-complete-btn::before {
  content: "";
  position: absolute;
  top: 1px;
  left: 7%;
  right: 7%;
  height: 1px;
  background: rgba(255,255,255,.38);
  pointer-events: none;
}

.dashboard-app .dashboard-complete-btn::after {
  content: "";
  position: absolute;
  width: 90px;
  height: 90px;
  right: -45px;
  top: -55px;
  border-radius: 50%;
  background: rgba(255,255,255,.08);
  pointer-events: none;
}

.dashboard-app .dashboard-complete-btn:hover {
  transform: translateY(-1px);
  filter: brightness(1.025);
}

/* Progress area */
.dashboard-app .dashboard-progress-track {
  box-shadow: inset 0 1px 2px rgba(31,41,55,.055);
}

.dashboard-app .dashboard-progress-fill {
  position: relative;
  overflow: hidden;
}

.dashboard-app .dashboard-progress-fill::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.22), transparent);
  transform: translateX(-100%);
  animation: dashboardProgressShine 3.8s ease-in-out infinite;
}

@keyframes dashboardProgressShine {
  0%, 55% { transform: translateX(-100%); }
  75%, 100% { transform: translateX(100%); }
}

/* Completed state: richer but still professional */
.dashboard-app .dashboard-habit-card.is-completed {
  border-color: #d9eee4 !important;
}

.dashboard-app .dashboard-habit-card.is-completed::before {
  background:
    radial-gradient(circle at 8% 0%, rgba(32,165,104,.065), transparent 22%),
    linear-gradient(110deg, rgba(255,255,255,.7), transparent 42%);
}

/* Small completed-count badge */
.dashboard-app .today-count-badge {
  box-shadow:
    0 5px 14px rgba(99,91,219,.08),
    inset 0 1px 0 rgba(255,255,255,.9);
}

/* Responsive: preserve the compact desktop look while allowing stacking */
@media (max-width: 1050px) {
  .dashboard-app .dashboard-habit-card {
    grid-template-columns: minmax(170px, .9fr) minmax(190px, 1.2fr) 145px !important;
    gap: 16px !important;
  }
}

@media (max-width: 760px) {
  .dashboard-app .dashboard-habit-card {
    grid-template-columns: 1fr !important;
    gap: 14px !important;
  }

  .dashboard-app .dashboard-complete-btn {
    width: 100% !important;
  }

  .dashboard-app .weekly-day-grid {
    gap: 5px !important;
  }
}



/* =========================================================
   STEP 2 — SUMMARY CARDS UI POLISH
   Visual-only: existing content/data/logic are unchanged.
========================================================= */

.dashboard-app .stats-grid {
  gap: 18px;
}

.dashboard-app .stats-grid .stat-card {
  min-height: 148px;
  border-radius: 18px;
  padding: 20px 21px;
  transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease;
}

.dashboard-app .stats-grid .stat-card:not(.primary) {
  background: linear-gradient(145deg, #ffffff 0%, #fbfbfe 100%);
}

.dashboard-app .stats-grid .stat-card:not(.primary):hover {
  transform: translateY(-3px);
  border-color: #dedff0;
  box-shadow:
    0 14px 30px rgba(31,41,55,.085),
    inset 0 1px 0 rgba(255,255,255,.98);
}

.dashboard-app .stats-grid .stat-card.primary {
  background:
    radial-gradient(circle at 88% 12%, rgba(255,255,255,.18), transparent 24%),
    linear-gradient(135deg, #6d63e8 0%, #7659e6 58%, #8052d8 100%);
  box-shadow:
    0 14px 30px rgba(99,91,219,.20),
    inset 0 1px 0 rgba(255,255,255,.24);
}

.dashboard-app .stats-grid .stat-card.primary:hover {
  transform: translateY(-3px);
  box-shadow:
    0 17px 34px rgba(99,91,219,.24),
    inset 0 1px 0 rgba(255,255,255,.27);
}

.dashboard-app .stats-grid .stat-top {
  min-height: 30px;
  align-items: center;
}

.dashboard-app .stats-grid .stat-top > span:first-child {
  font-weight: 650;
  letter-spacing: .05px;
}

.dashboard-app .stats-grid .stat-value {
  margin-top: 8px;
  font-size: 31px;
  line-height: 1;
  letter-spacing: -1px;
  font-weight: 800;
}

.dashboard-app .stats-grid .stat-card.primary .stat-value {
  text-shadow: 0 2px 12px rgba(31,24,91,.10);
}

.dashboard-app .stats-grid .stat-icon {
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  box-shadow:
    0 5px 12px rgba(31,41,55,.055),
    inset 0 1px 0 rgba(255,255,255,.92);
  transition: transform .2s ease;
}

.dashboard-app .stats-grid .stat-card:hover .stat-icon {
  transform: translateY(-1px) scale(1.03);
}

.dashboard-app .stats-grid .stat-card.primary .stat-icon {
  background: rgba(255,255,255,.15);
  border: 1px solid rgba(255,255,255,.18);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.20);
}

.dashboard-app .stats-grid .progress-bar {
  height: 7px;
  margin-top: 13px;
  border-radius: 999px;
  background: rgba(255,255,255,.18);
  overflow: hidden;
}

.dashboard-app .stats-grid .progress-fill {
  border-radius: 999px;
  background: rgba(255,255,255,.88);
  box-shadow: 0 1px 4px rgba(255,255,255,.18);
}

.dashboard-app .stats-grid .stat-card > p {
  margin-top: 9px;
  font-size: 11px;
  line-height: 1.35;
}

.dashboard-app .stats-grid .stat-card:not(.primary) > p {
  color: #7b8495;
}

.dashboard-app .stats-grid .stat-card:not(.primary) .positive {
  color: #15915b;
  font-weight: 650;
}

.dashboard-app .stats-grid .stat-card:nth-child(2) {
  border-top: 3px solid #f59e0b;
}

.dashboard-app .stats-grid .stat-card:nth-child(3) {
  border-top: 3px solid #8b5cf6;
}

.dashboard-app .stats-grid .stat-card:nth-child(4) {
  border-top: 3px solid #22a06b;
}

@media (max-width: 850px) {
  .dashboard-app .stats-grid {
    gap: 14px;
  }

  .dashboard-app .stats-grid .stat-card {
    min-height: 140px;
  }
}


/* =========================================================
   STEP 3 — THIS WEEK UI POLISH
   Visual-only: weekly data, calculations and content unchanged.
========================================================= */

.dashboard-app .weekly-overview-card {
  position: relative;
  overflow: visible;
  background:
    radial-gradient(circle at 100% 0%, rgba(99,91,219,.055), transparent 25%),
    linear-gradient(145deg, #ffffff 0%, #fafbfe 100%) !important;
  border-color: #e5e7ef !important;
  box-shadow:
    0 10px 26px rgba(31,41,55,.055),
    inset 0 1px 0 rgba(255,255,255,.98) !important;
}

.dashboard-app .weekly-overview-card::before {
  content: "";
  position: absolute;
  left: 28px;
  right: 28px;
  top: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(99,91,219,.20), transparent);
  pointer-events: none;
}

.dashboard-app .weekly-day-card {
  position: relative;
  overflow: hidden;
  border: 1px solid #e9ebf2 !important;
  background: #f8f9fc !important;
  box-shadow:
    0 4px 12px rgba(31,41,55,.035),
    inset 0 1px 0 rgba(255,255,255,.9);
  transition:
    transform .18s ease,
    box-shadow .18s ease,
    border-color .18s ease,
    background .18s ease;
}

.dashboard-app .weekly-day-card::after {
  content: "";
  position: absolute;
  left: 12%;
  right: 12%;
  top: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.95), transparent);
  pointer-events: none;
}

.dashboard-app .weekly-day-card:hover {
  transform: translateY(-2px);
  border-color: #dcdff0 !important;
  box-shadow:
    0 9px 20px rgba(31,41,55,.075),
    inset 0 1px 0 rgba(255,255,255,1);
}

.dashboard-app .weekly-day-card.is-today {
  background:
    linear-gradient(145deg, #f5f3ff, #efedff) !important;
  border-color: #c9c5ff !important;
  box-shadow:
    0 7px 18px rgba(99,91,219,.10),
    inset 0 1px 0 rgba(255,255,255,.95);
}

.dashboard-app .weekly-day-card.is-complete {
  background:
    linear-gradient(145deg, #f1fbf6, #e9f8f1) !important;
  border-color: #cfeadd !important;
}

.dashboard-app .weekly-day-card .weekly-day-bar {
  box-shadow: inset 0 1px 2px rgba(31,41,55,.06);
}

.dashboard-app .weekly-day-card .weekly-day-fill {
  box-shadow: inset 0 1px 0 rgba(255,255,255,.22);
}

.dashboard-app .weekly-month-badge {
  box-shadow:
    0 5px 13px rgba(99,91,219,.075),
    inset 0 1px 0 rgba(255,255,255,.9);
}

@media (max-width: 760px) {
  .dashboard-app .weekly-overview-card {
    padding: 17px !important;
  }

  .dashboard-app .weekly-day-grid {
    gap: 6px !important;
  }
}


/* =========================================================
   STEP 4 — CALENDAR UI POLISH
   Visual-only: calendar logic, dates and tooltip content unchanged.
========================================================= */

.dashboard-app .calendar-chart-card {
  background:
    radial-gradient(circle at 92% 0%, rgba(99,91,219,.045), transparent 24%),
    linear-gradient(145deg, #ffffff 0%, #fafbfe 100%) !important;
  border-color: #e5e7ef !important;
  box-shadow:
    0 10px 28px rgba(31,41,55,.055),
    inset 0 1px 0 rgba(255,255,255,.98) !important;
}

.dashboard-app .calendar-legend {
  gap: 9px !important;
  margin: 2px 0 18px !important;
}

.dashboard-app .calendar-legend-item {
  border: 1px solid rgba(148,163,184,.14);
  box-shadow:
    0 3px 9px rgba(31,41,55,.035),
    inset 0 1px 0 rgba(255,255,255,.75);
  transition: transform .16s ease, box-shadow .16s ease;
}

.dashboard-app .calendar-legend-item:hover {
  transform: translateY(-1px);
  box-shadow:
    0 6px 13px rgba(31,41,55,.06),
    inset 0 1px 0 rgba(255,255,255,.9);
}

.dashboard-app .calendar-grid {
  gap: 9px !important;
}

.dashboard-app .calendar-weekday {
  padding: 7px 0 !important;
  color: #687287 !important;
  letter-spacing: .25px;
}

.dashboard-app .calendar-day {
  min-height: 82px;
  border: 1px solid rgba(148,163,184,.20) !important;
  box-shadow:
    0 5px 13px rgba(31,41,55,.045),
    inset 0 1px 0 rgba(255,255,255,.48) !important;
  transition:
    transform .18s ease,
    box-shadow .18s ease,
    border-color .18s ease,
    filter .18s ease;
}

.dashboard-app .calendar-day:hover:not(.calendar-day-future) {
  transform: translateY(-2px);
  filter: saturate(1.04);
  box-shadow:
    0 9px 19px rgba(31,41,55,.09),
    inset 0 1px 0 rgba(255,255,255,.72) !important;
}

.dashboard-app .calendar-day.calendar-day-complete {
  background: linear-gradient(145deg, #c8f3d7 0%, #b9edcc 100%) !important;
  border-color: #a9dfbe !important;
  color: #166534 !important;
}

.dashboard-app .calendar-day.calendar-day-partial-high {
  background: linear-gradient(145deg, #e5ddff 0%, #d9d0fa 100%) !important;
  border-color: #cfc3f4 !important;
  color: #4c1d95 !important;
}

.dashboard-app .calendar-day.calendar-day-partial-low {
  background: linear-gradient(145deg, #ffe4c8 0%, #ffd9b3 100%) !important;
  border-color: #f5c99e !important;
  color: #9a3412 !important;
}

.dashboard-app .calendar-day.calendar-day-incomplete {
  background: linear-gradient(145deg, #ffe0e0 0%, #ffd2d2 100%) !important;
  border-color: #f2b9b9 !important;
  color: #991b1b !important;
}

.dashboard-app .calendar-day.calendar-day-future {
  background: linear-gradient(145deg, #f1f3f6 0%, #e8ebef 100%) !important;
  border-color: #dfe3e8 !important;
  color: #7a8494 !important;
  box-shadow: none !important;
}

.dashboard-app .calendar-day.calendar-day-today {
  box-shadow:
    0 0 0 2px rgba(245,158,11,.28),
    0 8px 18px rgba(245,158,11,.10),
    inset 0 1px 0 rgba(255,255,255,.7) !important;
}

.dashboard-app .calendar-day-number {
  font-weight: 800;
  letter-spacing: -.1px;
}

.dashboard-app .calendar-day-status {
  font-size: 11px !important;
  font-weight: 650 !important;
  opacity: .88;
}

/* Tooltip remains the same information, only gets a cleaner visual treatment. */
.dashboard-app .calendar-day-tooltip {
  width: 226px !important;
  padding: 13px !important;
  border: 1px solid rgba(255,255,255,.10);
  border-radius: 13px !important;
  background: rgba(23,32,51,.97) !important;
  box-shadow:
    0 16px 34px rgba(15,23,42,.24),
    0 2px 7px rgba(15,23,42,.12) !important;
  backdrop-filter: blur(8px);
}

.dashboard-app .calendar-day-tooltip-row {
  padding: 4px 5px;
  border-radius: 7px;
}

@media (max-width: 760px) {
  .dashboard-app .calendar-grid {
    gap: 6px !important;
  }

  .dashboard-app .calendar-day {
    min-height: 72px;
    padding: 8px !important;
  }

  .dashboard-app .calendar-day-tooltip {
    width: 205px !important;
  }
}


/* =========================================================
   STEP 5 — ANALYTICS UI POLISH
   Visual-only: charts, data, calculations and labels unchanged.
========================================================= */

.dashboard-app .analytics-page {
  min-width: 0;
}

.dashboard-app .analytics-page .analytics-charts {
  display: grid;
  gap: 18px;
}

.dashboard-app .analytics-page .chart-card {
  position: relative;
  overflow: hidden;
  border: 1px solid #e5e7ef !important;
  border-radius: 18px !important;
  background:
    radial-gradient(circle at 94% 0%, rgba(99,91,219,.04), transparent 22%),
    linear-gradient(145deg, #ffffff 0%, #fafbfe 100%) !important;
  box-shadow:
    0 9px 25px rgba(31,41,55,.055),
    inset 0 1px 0 rgba(255,255,255,.98) !important;
  transition:
    transform .18s ease,
    box-shadow .18s ease,
    border-color .18s ease;
}

.dashboard-app .analytics-page .chart-card:hover {
  transform: translateY(-2px);
  border-color: #dedff0 !important;
  box-shadow:
    0 13px 29px rgba(31,41,55,.075),
    inset 0 1px 0 rgba(255,255,255,1) !important;
}

.dashboard-app .analytics-page .chart-card.large-chart {
  border-top: 3px solid #6d63e8 !important;
}

.dashboard-app .analytics-page .chart-header {
  padding-bottom: 13px;
  border-bottom: 1px solid #eef0f5;
}

.dashboard-app .analytics-page .chart-header h3 {
  letter-spacing: -.25px;
  font-weight: 750;
}

.dashboard-app .analytics-page .chart-header p {
  color: #7a8496;
  line-height: 1.45;
}

.dashboard-app .analytics-page .chart-badge {
  border: 1px solid #e4e1fb;
  background: linear-gradient(145deg, #f6f4ff, #efedff) !important;
  color: #5d54d4 !important;
  box-shadow:
    0 5px 13px rgba(99,91,219,.055),
    inset 0 1px 0 rgba(255,255,255,.95);
}

.dashboard-app .analytics-page .chart-container {
  min-height: 270px;
  border-radius: 12px;
}

.dashboard-app .analytics-page .recharts-cartesian-grid line {
  stroke: #e9ebf2;
}

.dashboard-app .analytics-page .recharts-text {
  fill: #7b8495;
}

.dashboard-app .analytics-page .recharts-tooltip-wrapper {
  outline: none;
}

.dashboard-app .analytics-page .recharts-default-tooltip {
  border: 1px solid #e4e7ee !important;
  border-radius: 11px !important;
  background: rgba(255,255,255,.97) !important;
  box-shadow: 0 12px 26px rgba(31,41,55,.12) !important;
}

.dashboard-app .analytics-page .heatmap-cell-wrapper > div {
  transition:
    transform .16s ease,
    box-shadow .16s ease,
    filter .16s ease;
}

.dashboard-app .analytics-page .heatmap-cell-wrapper:hover > div {
  transform: scale(1.035);
  filter: saturate(1.05);
  box-shadow:
    0 6px 14px rgba(31,41,55,.10),
    inset 0 1px 0 rgba(255,255,255,.65) !important;
}

@media (max-width: 760px) {
  .dashboard-app .analytics-page .chart-card {
    border-radius: 15px !important;
  }

  .dashboard-app .analytics-page .chart-container {
    min-height: 235px;
  }

  .dashboard-app .analytics-page .chart-header {
    gap: 10px;
  }
}


/* =========================================================
   STEP 5 FIX — HEATMAP TOOLTIP VISIBILITY
   Tooltip size/content unchanged.
   It is allowed to extend outside the heatmap/card upward.
========================================================= */

.dashboard-app .analytics-page .chart-card {
  overflow: visible !important;
}

.dashboard-app .analytics-page .heatmap-cell-wrapper {
  overflow: visible !important;
}

.dashboard-app .analytics-page .heatmap-tooltip {
  z-index: 1000 !important;
  white-space: nowrap;
}

.dashboard-app .analytics-page .heatmap-cell-wrapper:hover .heatmap-tooltip {
  display: block !important;
}


/* =========================================================
   STEP 6 — HABITS PAGE UI POLISH
   Visual-only: habit data, calculations and actions unchanged.
========================================================= */

.dashboard-app .habits-page {
  min-width: 0;
}

.dashboard-app .habits-page .section-header {
  margin-bottom: 18px;
}

.dashboard-app .habits-page .section-header h3 {
  letter-spacing: -.25px;
  font-weight: 750;
}

.dashboard-app .habits-page .section-header p {
  color: #7a8496;
  line-height: 1.45;
}

.dashboard-app .habits-page .add-button {
  box-shadow:
    0 8px 18px rgba(99,91,219,.14),
    inset 0 1px 0 rgba(255,255,255,.20);
  transition:
    transform .18s ease,
    box-shadow .18s ease;
}

.dashboard-app .habits-page .add-button:hover {
  transform: translateY(-2px);
  box-shadow:
    0 11px 23px rgba(99,91,219,.19),
    inset 0 1px 0 rgba(255,255,255,.24);
}

.dashboard-app .habits-page .habit-container {
  gap: 16px;
}

.dashboard-app .habits-page .habit-card {
  position: relative;
  overflow: hidden;
  border: 1px solid #e5e7ef !important;
  border-radius: 18px !important;
  background:
    radial-gradient(circle at 96% 0%, rgba(99,91,219,.035), transparent 22%),
    linear-gradient(145deg, #ffffff 0%, #fbfbfd 100%) !important;
  box-shadow:
    0 8px 22px rgba(31,41,55,.05),
    inset 0 1px 0 rgba(255,255,255,.98) !important;
  transition:
    transform .18s ease,
    box-shadow .18s ease,
    border-color .18s ease;
}

.dashboard-app .habits-page .habit-card::before {
  content: "";
  position: absolute;
  left: 20px;
  right: 20px;
  top: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(99,91,219,.14), transparent);
  pointer-events: none;
}

.dashboard-app .habits-page .habit-card:hover {
  transform: translateY(-2px);
  border-color: #dedff0 !important;
  box-shadow:
    0 12px 27px rgba(31,41,55,.075),
    inset 0 1px 0 rgba(255,255,255,1) !important;
}

.dashboard-app .habits-page .habit-icon {
  border: 1px solid #e0e4ff;
  background: linear-gradient(145deg, #f5f4ff, #eef0ff);
  box-shadow:
    0 6px 13px rgba(99,91,219,.065),
    inset 0 1px 0 rgba(255,255,255,.9);
}

.dashboard-app .habits-page .habit-info h4 {
  letter-spacing: -.15px;
}

.dashboard-app .habits-page .habit-info > div > span {
  color: #7a8496;
}

.dashboard-app .habits-page .habit-actions button {
  width: 31px;
  height: 31px;
  border: 1px solid #e7e9f0;
  border-radius: 9px;
  background: #fafbfe;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.9);
  transition:
    transform .16s ease,
    background .16s ease,
    border-color .16s ease;
}

.dashboard-app .habits-page .habit-actions button:hover {
  transform: translateY(-1px);
  background: #f3f2ff;
  border-color: #d8d5f6;
}

.dashboard-app .habits-page .day {
  border: 1px solid #e5e8ef;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.8);
  transition:
    transform .14s ease,
    box-shadow .14s ease,
    border-color .14s ease;
}

.dashboard-app .habits-page .day:not(:disabled):hover {
  transform: translateY(-1px);
  box-shadow:
    0 5px 11px rgba(31,41,55,.07),
    inset 0 1px 0 rgba(255,255,255,.95);
}

.dashboard-app .habits-page .day.completed {
  box-shadow:
    0 4px 10px rgba(99,91,219,.10),
    inset 0 1px 0 rgba(255,255,255,.22);
}

.dashboard-app .habits-page .day.today {
  box-shadow:
    0 0 0 2px rgba(245,158,11,.20),
    0 5px 12px rgba(245,158,11,.08);
}

.dashboard-app .habits-page .habit-progress {
  min-width: 72px;
}

.dashboard-app .habits-page .habit-progress strong {
  letter-spacing: -.2px;
}

@media (max-width: 760px) {
  .dashboard-app .habits-page .habit-card {
    border-radius: 15px !important;
  }

  .dashboard-app .habits-page .habit-actions button {
    width: 29px;
    height: 29px;
  }
}


/* =========================================================
   STEP 8 — SETTINGS PAGE REFINEMENT
   Visual-only: existing settings content/functionality unchanged.
========================================================= */

.dashboard-app .settings-page {
  min-height: 0 !important;
  padding: 30px 26px !important;
  border: 1px solid #e5e7ef !important;
  border-radius: 20px !important;
  background:
    radial-gradient(circle at 94% 0%, rgba(99,91,219,.045), transparent 23%),
    linear-gradient(145deg, #ffffff 0%, #fafbfe 100%) !important;
  box-shadow:
    0 9px 24px rgba(31,41,55,.05),
    inset 0 1px 0 rgba(255,255,255,.98) !important;
  position: relative;
  overflow: visible !important;
}

.dashboard-app .settings-page::before {
  content: "";
  position: absolute;
  left: 26px;
  right: 26px;
  top: 0;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(99,91,219,.16),
    transparent
  );
  pointer-events: none;
}

.dashboard-app .settings-page h2 {
  margin: 0 0 16px !important;
  font-size: 25px !important;
  line-height: 1.2;
  letter-spacing: -.45px;
  font-weight: 780;
  color: #1f2433;
}

/* The existing settings text block gets a cleaner single-card treatment. */
.dashboard-app .settings-page h2 + p {
  margin: 0 !important;
  padding: 22px 22px 24px !important;
  border: 1px solid #e6e8ef !important;
  border-radius: 16px !important;
  background:
    linear-gradient(145deg, #ffffff 0%, #fbfbfd 100%) !important;
  box-shadow:
    0 7px 18px rgba(31,41,55,.045),
    inset 0 1px 0 rgba(255,255,255,.98) !important;
  color: #6f7a8d !important;
  font-size: 13px !important;
  line-height: 1.6 !important;
}

/* If the existing Settings page contains additional paragraphs,
   keep them visually grouped without changing their content. */
.dashboard-app .settings-page p + p {
  margin: 10px 0 0 !important;
  padding: 0 22px 2px !important;
  color: #7a8496 !important;
  font-size: 12.5px !important;
  line-height: 1.55 !important;
}

@media (max-width: 760px) {
  .dashboard-app .settings-page {
    padding: 23px 18px !important;
    border-radius: 16px !important;
  }

  .dashboard-app .settings-page h2 {
    font-size: 23px !important;
    margin-bottom: 13px !important;
  }

  .dashboard-app .settings-page h2 + p {
    padding: 18px 17px 20px !important;
    border-radius: 14px !important;
  }
}


/* =========================================================
   CUSTOM DELETE CONFIRMATION
   Replaces browser confirm() with an in-app modal.
========================================================= */

.dashboard-app .delete-confirm-overlay {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(15, 23, 42, .42);
  backdrop-filter: blur(4px);
  animation: deleteOverlayIn .16s ease-out;
}

.dashboard-app .delete-confirm-modal {
  width: min(420px, calc(100vw - 40px));
  padding: 24px;
  border: 1px solid rgba(255,255,255,.75);
  border-radius: 20px;
  background:
    radial-gradient(circle at 92% 0%, rgba(99,91,219,.06), transparent 25%),
    linear-gradient(145deg, #ffffff 0%, #fafbfe 100%);
  box-shadow:
    0 24px 60px rgba(15,23,42,.22),
    0 7px 18px rgba(31,41,55,.10),
    inset 0 1px 0 rgba(255,255,255,.98);
  animation: deleteModalIn .18s ease-out;
}

.dashboard-app .delete-confirm-icon {
  width: 46px;
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 15px;
  border: 1px solid #f2d0d0;
  border-radius: 13px;
  background: #fff3f3;
  font-size: 21px;
}

.dashboard-app .delete-confirm-content h3 {
  margin: 0;
  color: #1f2433;
  font-size: 20px;
  line-height: 1.25;
  letter-spacing: -.25px;
}

.dashboard-app .delete-confirm-content p {
  margin: 9px 0 4px;
  color: #5f697b;
  font-size: 13px;
  line-height: 1.55;
}

.dashboard-app .delete-confirm-content p strong {
  color: #252b3a;
}

.dashboard-app .delete-confirm-content > span {
  color: #8a93a3;
  font-size: 11.5px;
}

.dashboard-app .delete-confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
}

.dashboard-app .delete-confirm-actions button {
  min-width: 88px;
  height: 38px;
  padding: 0 16px;
  border-radius: 10px;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform .16s ease,
    box-shadow .16s ease,
    background .16s ease,
    border-color .16s ease;
}

.dashboard-app .delete-cancel-button {
  border: 1px solid #e1e4eb;
  background: #ffffff;
  color: #5e687a;
}

.dashboard-app .delete-cancel-button:hover {
  transform: translateY(-1px);
  border-color: #d5d9e2;
  background: #f8f9fb;
}

.dashboard-app .delete-confirm-button {
  border: 1px solid #dc4d5b;
  background: linear-gradient(145deg, #e55764, #d94250);
  color: #ffffff;
  box-shadow:
    0 7px 15px rgba(217,66,80,.20),
    inset 0 1px 0 rgba(255,255,255,.20);
}

.dashboard-app .delete-confirm-button:hover {
  transform: translateY(-1px);
  box-shadow:
    0 9px 19px rgba(217,66,80,.26),
    inset 0 1px 0 rgba(255,255,255,.22);
}

@keyframes deleteOverlayIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes deleteModalIn {
  from {
    opacity: 0;
    transform: translateY(5px) scale(.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@media (max-width: 760px) {
  .dashboard-app .delete-confirm-overlay {
    align-items: flex-end;
    padding: 14px;
  }

  .dashboard-app .delete-confirm-modal {
    width: 100%;
    padding: 21px;
    border-radius: 18px;
  }

  .dashboard-app .delete-confirm-actions {
    justify-content: stretch;
  }

  .dashboard-app .delete-confirm-actions button {
    flex: 1;
  }
}

/* FIX: This Week tooltip visibility */
.dashboard-app .weekly-overview-card {
  overflow: visible !important;
}

.dashboard-app .weekly-day-card {
  overflow: visible !important;
}

.dashboard-app .weekly-day-grid {
  overflow: visible !important;
}

`}</style>

      {deletedHabit && (
        <div
          className="undo-toast"
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: 9999,
            minWidth: "270px",
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            padding: "13px 14px 10px",
            boxShadow: "0 12px 30px rgba(15, 23, 42, 0.16)",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: "13px",
                color: "#475569",
                lineHeight: 1.35,
              }}
            >
              <strong style={{ color: "#111827" }}>
                {deletedHabit.habit.name}
              </strong>{" "}
              deleted
            </div>
            <div
              style={{
                fontSize: "11px",
                color: "#94a3b8",
                marginTop: "2px",
              }}
            >
              Undo available for 5 seconds
            </div>
          </div>

          <button
            onClick={() => {
              setHabits((prev) =>
                prev.map((item) =>
                  item.id === deletedHabit.habit.id
                    ? { ...item, deletedYear: undefined, deletedMonth: undefined }
                    : item
                )
              );
              setDeletedHabit(null);
            }}
            style={{
              border: "none",
              background: "#635bdb",
              color: "#ffffff",
              borderRadius: "8px",
              padding: "7px 11px",
              fontWeight: "700",
              cursor: "pointer",
            }}
          >
            Undo
          </button>

          <button
            onClick={() => setDeletedHabit(null)}
            aria-label="Close notification"
            title="Dismiss"
            style={{
              border: "none",
              background: "transparent",
              color: "#94a3b8",
              fontSize: "18px",
              lineHeight: 1,
              cursor: "pointer",
              padding: "3px",
            }}
          >
            ×
          </button>

          <div
            style={{
              position: "absolute",
              left: "0",
              bottom: "0",
              height: "3px",
              width: "100%",
              borderRadius: "0 0 14px 14px",
              background: "#635bdb",
              opacity: 0.25,
            }}
          />
        </div>
      )}

      {showHabitModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10000,
          }}
        >
          <div
            style={{
              position: "relative",
              background: "#ffffff",
              borderRadius: "20px",
              padding: "28px",
              width: "400px",
              maxWidth: "90%",
              boxShadow: "0 20px 50px rgba(0,0,0,0.18)",
              border: "1px solid #eef0f4",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setShowHabitModal(false);
                setEditingHabit(null);
              }}
              style={{
                position: "absolute",
                top: "18px",
                right: "18px",
                width: "32px",
                height: "32px",
                border: "none",
                borderRadius: "8px",
                background: "#f3f4f6",
                color: "#6b7280",
                fontSize: "20px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              ×
            </button>

            <h2
              style={{
                margin: "0 0 6px",
                fontSize: "22px",
                fontWeight: "700",
                color: "#111827",
              }}
            >
              {editingHabit ? "Edit Habit" : "Add New Habit"}
            </h2>

            <p
              style={{
                margin: "0 0 22px",
                fontSize: "13px",
                color: "#6b7280",
              }}
            >
              {editingHabit
                ? "Update your habit details"
                : "Create a new habit to track"}
            </p>

            <label>Habit Name</label>

            <input
              type="text"
              placeholder="Habit name"
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "12px 14px",
                marginBottom: "12px",
                border: "1px solid #e5e7eb",
                borderRadius: "10px",
                fontSize: "14px",
                outline: "none",
              }}
            />

            <div style={{ marginBottom: "16px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: "8px",
                }}
              >
                Choose Icon
              </label>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(6, 1fr)",
                  gap: "8px",
                }}
              >
                {[
                  "📚",
                  "🏃",
                  "💧",
                  "📖",
                  "🧘",
                  "🎯",
                  "💻",
                  "🏋️",
                  "🥗",
                  "😴",
                  "🎨",
                  "🎵",
                ].map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setHabitIcon(icon)}
                    style={{
                      height: "44px",
                      border:
                        habitIcon === icon
                          ? "2px solid #6366f1"
                          : "1px solid #e5e7eb",
                      boxShadow:
                        habitIcon === icon
                          ? "0 4px 10px rgba(99, 102, 241, 0.18)"
                          : "none",
                      transform:
                        habitIcon === icon ? "scale(1.05)" : "scale(1)",
                      borderRadius: "10px",
                      background:
                        habitIcon === icon ? "#eef2ff" : "#ffffff",
                      fontSize: "21px",
                      cursor: "pointer",
                    }}
                  >
                    {icon}
                  </button>
                ))}
              </div>

              <div
                style={{
                  marginTop: "8px",
                  fontSize: "12px",
                  color: "#6b7280",
                }}
              >
                Selected: {habitIcon}
              </div>
            </div>

            <label
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: "600",
                color: "#374151",
                marginBottom: "7px",
              }}
            >
              Category
            </label>

            <select
              value={habitCategory}
              onChange={(e) => setHabitCategory(e.target.value)}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "12px 14px",
                marginBottom: "18px",
                border: "1px solid #e5e7eb",
                borderRadius: "10px",
                fontSize: "14px",
                background: "#ffffff",
                color: "#374151",
                outline: "none",
                cursor: "pointer",
              }}
            >
              <option value="Learning">Learning</option>
              <option value="Fitness">Fitness</option>
              <option value="Health">Health</option>
              <option value="Personal">Personal</option>
              <option value="Work">Work</option>
              <option value="Other">Other</option>
            </select>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                marginTop: "8px",
              }}
            >
              <button
                onClick={() => {
                  setShowHabitModal(false);
                  setEditingHabit(null);
                }}
                style={{
                  padding: "10px 18px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "10px",
                  background: "#ffffff",
                  color: "#374151",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>

              <button
                style={{
                  padding: "10px 20px",
                  border: "none",
                  borderRadius: "10px",
                  background: "#6366f1",
                  color: "#ffffff",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                  boxShadow: "0 4px 10px rgba(99, 102, 241, 0.25)",
                }}
                onClick={() => {
                  if (!habitName.trim()) return;

                  if (editingHabit) {
                    setHabits((prev) =>
                      prev.map((item) =>
                        item.id === editingHabit.id
                          ? {
                              ...item,
                              name: habitName.trim(),
                              icon: habitIcon || "⭐",
                              category: habitCategory || "Personal",
                            }
                          : item
                      )
                    );
                  } else {
                    setHabits((prev) => [
                      ...prev,
                      {
                        id: Date.now(),
                        name: habitName.trim(),
                        icon: habitIcon || "⭐",
                        category: habitCategory || "Personal",
                        createdYear: currentYear,
                        createdMonth: currentMonth,
                        createdDay: currentDay,
                      },
                    ]);
                  }

                  setEditingHabit(null);
                  setShowHabitModal(false);
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✓</div>
          <div>
            <h1>HabitFlow</h1>
            <span>Track your growth</span>
          </div>
        </div>

        <nav>
          <button
            className={`nav-item ${
              activePage === "Dashboard" ? "active" : ""
            }`}
            onClick={() => setActivePage("Dashboard")}
          >
            <span>⌂</span>
            Dashboard
          </button>

          <button
            className={`nav-item ${
              activePage === "Habits" ? "active" : ""
            }`}
            onClick={() => setActivePage("Habits")}
          >
            <span>✓</span>
            Habits
          </button>

          <button
            className={`nav-item ${
              activePage === "Calendar" ? "active" : ""
            }`}
            onClick={() => setActivePage("Calendar")}
          >
            <span>▦</span>
            Calendar
          </button>

          <button
            className={`nav-item ${
              activePage === "Analytics" ? "active" : ""
            }`}
            onClick={() => setActivePage("Analytics")}
          >
            <span>↗</span>
            Analytics
          </button>

          <button
            className={`nav-item ${
              activePage === "Settings" ? "active" : ""
            }`}
            onClick={() => setActivePage("Settings")}
          >
            <span>⚙</span>
            Settings
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">A</div>
            <div>
              <strong>My Progress</strong>
              <span>Personal tracker</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main
  className="main dashboard-app"
  
>
        {activePage === "Dashboard" && (
          <>
            <header className="topbar">
              <div>
                <p className="greeting">TRACK YOUR HABIT 👋</p>
                <h2>My Habit Dashboard</h2>
              </div>

              <MonthSelector
                currentYear={currentYear}
                currentMonth={currentMonth}
                selectedYear={viewYear}
                selectedMonth={viewMonth}
                monthOptions={monthOptions}
                isOpen={showMonthPicker}
                onToggle={() => setShowMonthPicker((prev) => !prev)}
                onSelect={selectMonth}
              />
            </header>

            <section className="stats-grid">
              <div className="stat-card primary">
                <div className="stat-top">
                  <span>Overall Progress</span>
                  <span className="stat-icon">◔</span>
                </div>

                <div className="stat-value">{overallProgress}%</div>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>

                <p>Based on completed days</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Current Streak</span>
                  <span className="stat-icon orange">🔥</span>
                </div>

                <div className="stat-value">{currentStreak}</div>
                <p>{currentStreak === 0 ? "Start your streak today" : "Days in a row"}</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Best Streak</span>
                  <span className="stat-icon purple">🏆</span>
                </div>

                <div className="stat-value">{bestStreak}</div>
                <p>Your personal best</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Growth</span>
                  <span className="stat-icon green">↗</span>
                </div>

                <div className="stat-value">{growth}%</div>
                <p className="positive">Monthly performance</p>
              </div>
            </section>

            {/* Weekly Overview */}
<section
  className="weekly-overview-card"
  style={{
    marginTop: "24px",
    marginBottom: "26px",
    padding: "20px 22px",
    background: "#ffffff",
    border: "1px solid #e8eaf2",
    borderRadius: "18px",
    boxShadow: "0 8px 24px rgba(31, 41, 55, 0.06)",
    overflow: "visible",
  }}
>
  {/* HEADER */}
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "18px",
    }}
  >
    <div>
      <h3
        style={{
          margin: 0,
          fontSize: "20px",
          fontWeight: 700,
          color: "#111827",
        }}
      >
        This Week
      </h3>

      <p
        style={{
          margin: "5px 0 0",
          fontSize: "13px",
          color: "#6b7280",
        }}
      >
        Tap a day to see completed and pending habits
      </p>
    </div>
  </div>

  {/* WEEK DAYS */}
  <div
    className="weekly-day-grid"
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
      gap: "10px",
      overflow: "visible",
    }}
  >
    {Array.from({ length: 7 }, (_, index) => {
      const date = new Date(currentYear, currentMonth, currentDay - 6 + index);

      const day = date.getDate();
      const dateYear = date.getFullYear();
      const dateMonth = date.getMonth();

      const weekDayKey = `${dateYear}-${dateMonth}-${day}`;

      const dayName = date.toLocaleDateString("en-US", {
        weekday: "short",
      });

      const isToday =
        dateYear === currentYear &&
        dateMonth === currentMonth &&
        day === currentDay;

      const habitsForDate = getHabitsActiveOnDate(
        dateYear,
        dateMonth,
        day
      );

      const completedCount = habitsForDate.filter((habit) => {
        return completed[`${habit.id}-${dateYear}-${dateMonth}-${day}`];
      }).length;

      const totalHabits = habitsForDate.length;

      const progress =
        totalHabits === 0
          ? 0
          : Math.round((completedCount / totalHabits) * 100);

      const isSelected = selectedWeekDay === weekDayKey;

      return (
        <div
  key={weekDayKey}
  type="button"
  className="weekly-day-card"
  ref={(el) => {
    if (el) weekDayRefs.current[weekDayKey] = el;
    else delete weekDayRefs.current[weekDayKey];
  }}
  onClick={() => selectWeekDay(weekDayKey)}
  style={{
    position: "relative",
    zIndex: isSelected ? 1000 : 1,
    border: isSelected
      ? "2px solid #6366f1"
      : "1px solid #e5e7eb",
    borderRadius: "14px",
    background: isToday ? "#f5f3ff" : "#ffffff",
    padding: "12px 6px",
    cursor: "pointer",
    minWidth: 0,
    outline: "none",
    overflow: "visible",
    boxShadow: isSelected
      ? "0 4px 12px rgba(99, 102, 241, 0.15)"
      : "none",
  }}
>
  <div
    style={{
      fontSize: "12px",
      fontWeight: 600,
      color: "#6b7280",
      marginBottom: "5px",
    }}
  >
    {dayName}
  </div>

  <div
    style={{
      fontSize: "20px",
      fontWeight: 700,
      color: "#111827",
      marginBottom: "6px",
    }}
  >
    {day}
  </div>

  <div
    style={{
      fontSize: "12px",
      fontWeight: 600,
      color:
        progress === 100
          ? "#15803d"
          : progress > 0
          ? "#6d28d9"
          : "#dc2626",
    }}
  >
    {completedCount}/{totalHabits}
  </div>

  <div
    style={{
      marginTop: "7px",
      height: "5px",
      borderRadius: "999px",
      background: "#e5e7eb",
      overflow: "hidden",
    }}
  >
    <div
      style={{
        width: `${progress}%`,
        height: "100%",
        background:
          progress === 100
            ? "#22c55e"
            : progress > 0
            ? "#8b5cf6"
            : "#ef4444",
        borderRadius: "999px",
      }}
    />
  </div>

</div>
      );
    })}
  </div>

  {selectedWeekDay && weekTooltipPosition && createPortal(
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        position: "fixed",
        top: `${weekTooltipPosition.top}px`,
        left: `${weekTooltipPosition.left}px`,
        width: "230px",
        maxHeight: "70vh",
        overflowY: "auto",
        padding: "14px",
        background: "#172033",
        color: "#ffffff",
        borderRadius: "13px",
        boxShadow: "0 14px 30px rgba(15, 23, 42, 0.25)",
        zIndex: 99999,
        boxSizing: "border-box",
      }}
    >
      {(() => {
        const [y, m, d] = selectedWeekDay.split("-").map(Number);
        const selectedDate = new Date(y, m, d);
        const selectedName = selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
        const doneCount = activeHabits.filter((habit) => completed[`${habit.id}-${y}-${m}-${d}`]).length;
        return (
          <>
            <div style={{ fontSize: "12px", fontWeight: 800, marginBottom: "10px", paddingBottom: "8px", borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
              {selectedName} — {doneCount}/{habits.length}
            </div>
            {activeHabits.length === 0 ? (
              <div style={{ fontSize: "11px", color: "#cbd5e1" }}>No habits added</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                {activeHabits.map((habit) => {
                  const done = Boolean(completed[`${habit.id}-${y}-${m}-${d}`]);
                  return (
                    <div key={`week-tooltip-${habit.id}-${selectedWeekDay}`} style={{ display: "flex", alignItems: "center", gap: "7px", fontSize: "11px", padding: "6px 7px", borderRadius: "8px", background: "rgba(255,255,255,0.06)" }}>
                      <span style={{ color: done ? "#86efac" : "#fca5a5", fontWeight: 800 }}>{done ? "✓" : "✕"}</span>
                      <span style={{ flex: 1, minWidth: 0, color: "#ffffff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{habit.icon} {habit.name}</span>
                      <span style={{ color: done ? "#86efac" : "#fca5a5", fontWeight: 700, fontSize: "10px" }}>{done ? "Done" : "Not done"}</span>
                    </div>
                  );
                })}
              </div>
            )}
            <button type="button" onClick={() => setSelectedWeekDay(null)} style={{ width: "100%", marginTop: "10px", padding: "7px", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "8px", background: "rgba(255,255,255,0.07)", color: "#cbd5e1", fontSize: "10px", fontWeight: 700, cursor: "pointer" }}>Close</button>
          </>
        );
      })()}
    </div>,
    document.body
  )}


    
</section>

            <section className="section-header" style={{ marginTop: "28px" }}>
              <div>
                <h3>Today's Habits</h3>
                <p>Quickly see what you have completed today.</p>
              </div>

              <div
                style={{
                  padding: "8px 12px",
                  borderRadius: "10px",
                  background: "#f1f0ff",
                  color: "#635bdb",
                  fontSize: "12px",
                  fontWeight: "700",
                  whiteSpace: "nowrap",
                }}
              >
                {activeHabits.filter((habit) => getCurrentStatus(habit.id, currentDay)).length}/{activeHabits.length} completed
              </div>
            </section>

            <section
              className="habit-container"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr",
                gap: "14px",
                marginBottom: "8px",
              }}
            >
              {activeHabits.map((habit) => {
                const completedToday = getCurrentStatus(habit.id, currentDay);
                const progress = getProgress(habit.id);

                return (
                  <div
                    className="habit-card"
                    key={`dashboard-${habit.id}`}
                    style={{
                      minHeight: "0",
                      padding: "16px 18px",
                      display: "grid",
                      gridTemplateColumns: "minmax(180px, 1.05fr) minmax(220px, 1.55fr) 170px",
                      alignItems: "center",
                      gap: "24px",
                      background: "#ffffff",
                      border: "1px solid #e7e9f0",
                      borderRadius: "16px",
                      boxShadow: "0 6px 18px rgba(31, 41, 55, 0.045)",
                    }}
                  >
                    <div
                      className="habit-info"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "13px",
                        minWidth: 0,
                        paddingLeft: "2px",
                      }}
                    >
                      <div className="habit-icon">{habit.icon}</div>
                      <div style={{ minWidth: 0 }}>
                        <h4 style={{ marginBottom: "5px" }}>{habit.name}</h4>
                        <span>{habit.category}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`day ${completedToday ? "completed" : ""}`}
                      onClick={() => toggleCurrentHabit(habit.id, currentDay)}
                      title={`Toggle ${habit.name} for today`}
                      style={{
                        width: "100%",
                        minHeight: "44px",
                        margin: 0,
                        cursor: "pointer",
                        borderRadius: "11px",
                        border: completedToday
                          ? "1px solid #16a36a"
                          : "1px solid #756ce6",
                        background: completedToday
                          ? "#20a568"
                          : "#635bdb",
                        color: "#ffffff",
                        fontWeight: "700",
                        fontSize: "13px",
                        boxShadow: completedToday
                          ? "0 6px 16px rgba(32, 165, 104, 0.16)"
                          : "0 6px 16px rgba(99, 91, 219, 0.16)",
                        transition: "all 0.2s ease",
                      }}
                    >
                      {completedToday
                        ? "✓ Completed today"
                        : "○ Mark as complete"}
                    </button>

                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "7px",
                          fontSize: "11px",
                          color: "#667085",
                          letterSpacing: "0.1px",
                        }}
                      >
                        <span>Monthly progress</span>
                        <strong
                          style={{
                            color: "#252b3a",
                            fontSize: "14px",
                          }}
                        >
                          {progress}%
                        </strong>
                      </div>

                      <div
                        style={{
                          height: "7px",
                          background: "#e8eaf3",
                          borderRadius: "999px",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${progress}%`,
                            height: "100%",
                            background:
                              progress === 100
                                ? "#20a568"
                                : "#756ce6",
                            borderRadius: "999px",
                            transition: "width 0.25s ease",
                          }}
                        />
                      </div>

                      <div
                        style={{
                          marginTop: "6px",
                          fontSize: "10px",
                          color: completedToday ? "#15915b" : "#8a94a6",
                        }}
                      >
                        {completedToday
                          ? "Completed today"
                          : "Not completed yet today"}
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}

        {activePage === "Habits" && (
          <div className="habits-page">
            <header className="topbar">
              <div>
                <p className="greeting">Track your progress 👋</p>
                <h2>My Habits</h2>
              </div>

              <MonthSelector
                currentYear={currentYear}
                currentMonth={currentMonth}
                selectedYear={viewYear}
                selectedMonth={viewMonth}
                monthOptions={monthOptions}
                isOpen={showMonthPicker}
                onToggle={() => setShowMonthPicker((prev) => !prev)}
                onSelect={selectMonth}
              />
            </header>

            <section className="section-header">
              <div>
                <h3>Monthly Habits</h3>
                <p>
                  {isCurrentMonth
                    ? "Complete your habits every day. Future dates are locked."
                    : "Viewing historical data. This month is read-only."}
                </p>
              </div>

              <button
                className="add-button"
                disabled={!isCurrentMonth}
                onClick={() => {
                  if (!isCurrentMonth) return;
                  setEditingHabit(null);
                  setHabitName("");
                  setHabitIcon("⭐");
                  setHabitCategory("Personal");
                  setShowHabitModal(true);
                }}
              >
                + Add Habit
              </button>
            </section>

            <section className="habit-container">
              {viewHabits.map((habit) => {
                const progress = getProgress(habit.id);

                return (
                  <div className="habit-card" key={habit.id}>
                    <div className="habit-info">
                      <div className="habit-icon">{habit.icon}</div>

                      <div>
                        <h4>{habit.name}</h4>
                        <span>{habit.category}</span>

                        <div className="habit-actions">
                          <button
                            className="edit-habit-button"
                            disabled={!isCurrentMonth}
                            onClick={() => {
                              if (!isCurrentMonth) return;
                              setEditingHabit(habit);
                              setHabitName(habit.name);
                              setHabitIcon(habit.icon);
                              setHabitCategory(habit.category);
                              setShowHabitModal(true);
                            }}
                            title="Edit habit"
                          >
                            ✏️
                          </button>

                          <button
                            className="delete-habit-button"
                            disabled={!isCurrentMonth}
                            onClick={() => {
                              if (!isCurrentMonth) return;
                              deleteHabit(habit.id);
                            }}
                            title="Delete habit"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="day-grid">
                      {Array.from(
                        { length: daysInMonth },
                        (_, index) => {
                          const day = index + 1;
                          const isActive = isHabitActiveOnDate(
                            habit,
                            viewYear,
                            viewMonth,
                            day
                          );
                          const isFuture = isCurrentMonth && day > currentDay;
                          const isReadOnly = !isCurrentMonth;
                          const isCompleted = isActive && getStatus(habit.id, day);

                          return (
                            <button
                              key={day}
                              className={`day ${
                                isCompleted ? "completed" : ""
                              } ${isFuture ? "future" : ""} ${
                                day === currentDay && isActive ? "today" : ""
                              } ${!isActive ? "inactive" : ""}`}
                              disabled={!isActive || isFuture || isReadOnly}
                              onClick={() => toggleHabit(habit.id, day)}
                              title={
                                !isActive
                                  ? "Habit not active on this date"
                                  : isFuture
                                  ? "Future date locked"
                                  : isReadOnly
                                  ? "Past month is read-only"
                                  : `Day ${day}`
                              }
                            >
                              {!isActive ? "" : isCompleted ? "✓" : day}
                            </button>
                          );
                        }
                      )}
                    </div>

                    <div className="habit-progress">
                      <strong>{progress}%</strong>
                      <span>Growth</span>
                    </div>
                  </div>
                );
              })}
            </section>
          </div>
        )}

        {activePage === "Calendar" && (
          <>
            <header className="topbar">
              <div>
                <p className="greeting">Your monthly overview 📅</p>
                <h2>Calendar</h2>
              </div>

              <MonthSelector
                currentYear={currentYear}
                currentMonth={currentMonth}
                selectedYear={viewYear}
                selectedMonth={viewMonth}
                monthOptions={monthOptions}
                isOpen={showMonthPicker}
                onToggle={() => setShowMonthPicker((prev) => !prev)}
                onSelect={selectMonth}
              />
            </header>

            <section className="chart-card calendar-chart-card">
              <div className="chart-header">
                <div>
                  <h3>{monthName} {viewYear}</h3>
                  <p>Daily habit completion overview</p>
                </div>
              </div>

              <div
                className="calendar-legend"
                style={{
                  display: "flex",
                  gap: "12px",
                  flexWrap: "wrap",
                  margin: "4px 0 18px",
                  fontSize: "11px",
                  color: "#5f6675",
                }}
              >
                {[
                  ["#15803d", "#bbf7d0", "100% done"],
                  ["#6d28d9", "#ddd6fe", "50–99% done"],
                  ["#c2410c", "#fed7aa", "1–49% done"],
                  ["#dc2626", "#fecaca", "0% done"],
                  ["#64748b", "#e2e8f0", "Future"],
                ].map(([dot, bg, label]) => (
                  <span
                    key={label}
                    className="calendar-legend-item"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "7px",
                      padding: "5px 9px",
                      borderRadius: "999px",
                      background: bg,
                      fontWeight: "600",
                    }}
                  >
                    <span
                      style={{
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        background: dot,
                      }}
                    />
                    {label}
                  </span>
                ))}
              </div>

              <div
                className="calendar-grid"
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                  gap: "8px",
                  padding: "8px 0 0",
                }}
              >
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                  (day) => (
                    <div
                      key={day}
                      className="calendar-weekday"
                      style={{
                        textAlign: "center",
                        fontSize: "11px",
                        fontWeight: "700",
                        color: "#6b7280",
                        padding: "8px 0",
                      }}
                    >
                      {day}
                    </div>
                  )
                )}

                {Array.from({
                  length: new Date(
                    viewYear,
                    viewMonth,
                    1
                  ).getDay(),
                }).map((_, index) => (
                  <div key={`empty-${index}`} />
                ))}

                {Array.from({ length: daysInMonth }, (_, index) => {
                  const day = index + 1;
                  const habitsForDate = getHabitsActiveOnDate(
                    viewYear,
                    viewMonth,
                    day
                  );
                  const completedCount = habitsForDate.filter((habit) =>
                    getStatus(habit.id, day)
                  ).length;

                  const percentage =
                    habitsForDate.length > 0
                      ? Math.round(
                          (completedCount / habitsForDate.length) * 100
                        )
                      : 0;

                  const isFuture = isCurrentMonth && day > currentDay;
                  const isReadOnly = !isCurrentMonth;

                  return (
                    <div
                      key={day}
                      className={`calendar-day ${
                        isFuture
                          ? "calendar-day-future"
                          : percentage === 100
                          ? "calendar-day-complete"
                          : percentage >= 50
                          ? "calendar-day-partial-high"
                          : percentage > 0
                          ? "calendar-day-partial-low"
                          : "calendar-day-incomplete"
                      } ${
                        isCurrentMonth && day === currentDay && !isFuture
                          ? "calendar-day-today"
                          : ""
                      }`}
                      ref={(el) => {
                        if (el) calendarDayRefs.current[day] = el;
                        else delete calendarDayRefs.current[day];
                      }}
                      onMouseEnter={() => {
                        if (!isFuture) {
                          setHoveredCalendarDay(day);
                          requestAnimationFrame(() => updateCalendarTooltipPosition(day));
                        }
                      }}
                      onMouseLeave={() => setHoveredCalendarDay(null)}
                      style={{
                        position: "relative",
                        minHeight: "82px",
                        border: isCurrentMonth && day === currentDay && !isFuture
                          ? "2px solid #ffffff"
                          : "1px solid transparent",
                        outline:
                          isCurrentMonth && day === currentDay && !isFuture
                            ? "2px solid #f59e0b"
                            : "none",
                        borderRadius: "14px",
                        padding: "9px",
                        background: isFuture
                          ? "#e2e8f0"
                          : percentage === 100
                          ? "#bbf7d0"
                          : percentage >= 50
                          ? "#ddd6fe"
                          : percentage > 0
                          ? "#fed7aa"
                          : "#fecaca",
                        color: isFuture ? "#64748b" : "#374151",
                        boxShadow:
                          isCurrentMonth && day === currentDay && !isFuture
                            ? "0 0 0 3px rgba(245, 158, 11, 0.15)"
                            : "0 4px 12px rgba(15, 23, 42, 0.08)",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        cursor: isFuture ? "default" : "pointer",
                      }}
                    >
                      {hoveredCalendarDay === day && !isFuture && calendarTooltipPosition &&
                        createPortal(
                          <div
                            className="calendar-day-tooltip"
                            style={{
                              position: "fixed",
                              top: `${calendarTooltipPosition.top}px`,
                              left: `${calendarTooltipPosition.left}px`,
                              width: "226px",
                              maxWidth: "calc(100vw - 24px)",
                              boxSizing: "border-box",
                              padding: "12px",
                              background: "#172033",
                              color: "#ffffff",
                              borderRadius: "12px",
                              boxShadow: "0 12px 28px rgba(15, 23, 42, 0.24)",
                              zIndex: 99999,
                              pointerEvents: "none",
                            }}
                          >
                            <div style={{ fontSize: "11px", fontWeight: "800", marginBottom: "8px" }}>
                              {monthName} {day} — {completedCount}/{getHabitsActiveOnDate(viewYear, viewMonth, day).length} completed
                            </div>
                            <div style={{ display: "grid", gap: "5px" }}>
                              {getHabitsActiveOnDate(viewYear, viewMonth, day).length === 0 ? (
                                <span style={{ fontSize: "10px", color: "#cbd5e1" }}>No habits added</span>
                              ) : (
                                getHabitsActiveOnDate(viewYear, viewMonth, day).map((habit) => {
                                  const done = getStatus(habit.id, day);
                                  return (
                                    <div
                                      key={`tooltip-${habit.id}-${day}`}
                                      className="calendar-day-tooltip-row"
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "7px",
                                        fontSize: "10px",
                                        color: done ? "#bbf7d0" : "#fecaca",
                                      }}
                                    >
                                      <span>{done ? "✓" : "✕"}</span>
                                      <span style={{ color: "#ffffff" }}>{habit.icon} {habit.name}</span>
                                      <span style={{ marginLeft: "auto", fontWeight: "700" }}>
                                        {done ? "Done" : "Not done"}
                                      </span>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>,
                          document.body
                        )}

                      <strong
                        className="calendar-day-number"
                        style={{
                          fontSize: "13px",
                          color: "inherit",
                        }}
                      >
                        {day}
                      </strong>

                      <div
                        className="calendar-day-status"
                        style={{
                          marginTop: "10px",
                          fontSize: "11px",
                          color: isFuture
                            ? "#64748b"
                            : "#4b5563",
                          fontWeight: "600",
                        }}
                      >
                        {isFuture
                          ? "🔒 Future"
                          : `${completedCount}/${viewHabits.length} done`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {activePage === "Analytics" && (
          <>
            <header className="topbar">
              <div>
                <p className="greeting">See your progress 📊</p>
                <h2>Analytics</h2>
              </div>

              <MonthSelector
                currentYear={currentYear}
                currentMonth={currentMonth}
                selectedYear={viewYear}
                selectedMonth={viewMonth}
                monthOptions={monthOptions}
                isOpen={showMonthPicker}
                onToggle={() => setShowMonthPicker((prev) => !prev)}
                onSelect={selectMonth}
              />
            </header>

            <section className="analytics-section analytics-page">
              <AnalyticsCharts
                habits={viewHabits}
                completed={completed}
                year={viewYear}
                month={viewMonth}
                currentDay={viewLastDay}
              />
            </section>
          </>
        )}

        {activePage === "Settings" && (
          <div className="settings-page">
            <header className="topbar">
              <div>
                <p className="greeting">Customize your tracker ⚙️</p>
                <h2>Settings</h2>
              </div>
            </header>

            <section className="chart-card">
              <div className="chart-header">
                <div>
                  <h3>HabitFlow Settings</h3>
                  <p>Manage your habit tracker.</p>
                </div>
              </div>

              <div style={{ marginTop: "20px" }}>
                <p
                  style={{
                    color: "#6b7280",
                    fontSize: "13px",
                    lineHeight: 1.6,
                  }}
                >
                  Your habits and completion data are stored locally in
                  your browser.
                </p>
              </div>
            </section>
          </div>
        )}

        {showDeleteModal && habitToDelete && (
          <div
            className="delete-confirm-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-confirm-title"
          >
            <div className="delete-confirm-modal">
              <div className="delete-confirm-icon">🗑️</div>

              <div className="delete-confirm-content">
                <h3 id="delete-confirm-title">Delete Habit?</h3>
                <p>
                  Are you sure you want to delete{" "}
                  <strong>“{habitToDelete.name}”</strong>?
                </p>
                <span>This action cannot be undone.</span>
              </div>

              <div className="delete-confirm-actions">
                <button
                  type="button"
                  className="delete-cancel-button"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setHabitToDelete(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="delete-confirm-button"
                  onClick={confirmDeleteHabit}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default App;
