import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { loadData, addVisit } from './storage';
import {
  RATE_PER_VISIT,
  DAILY_TARGET,
  WEEKLY_EARNINGS_TARGET,
  getTodayVisits,
  getWeekVisits,
  getWeekEarnings,
  getCurrentStreak,
  getWeekHistory,
  getLastWeekDelta,
  getMoneyOnTable,
  formatDateDisplay,
  formatDocRef,
  getDayOfWeek,
  getWeekStart
} from './calculations';

// Color palette
const COLORS = {
  bg: '#F2F0EB',
  fg: '#0A0A0A',
  bgInverted: '#0A0A0A',
  fgInverted: '#F2F0EB'
};

// Whisper messages
const WHISPERS = [
  "THEY DONT WANT YOU TO COMPLETE THE 9",
  "THE SYSTEM IS DESIGNED TO STOP YOU AT 8",
  "EVERY CANCELLED VISIT FUNDS THEIR AGENDA",
  "WOLVES DONT CANCEL APPOINTMENTS",
  "THE MATRIX GLITCHES WHEN YOU HIT 9",
  "FOLLOW THE MONEY 80 AT A TIME",
  "WHILE THEY RESTED YOU NOTICED",
  "THE ELITES DONT WANT A 9 VISIT PT",
  "CURIOUS HOW THEY NEVER MENTION THE 9TH VISIT",
  "REAL EYES REALIZE REAL VISITS"
];

// Completion celebration messages
const COMPLETION_TEXTS = [
  "THE PROPHECY IS REAL",
  "THEY ARE MEETING ABOUT YOU RIGHT NOW",
  "THE SIMULATION DIDNT ACCOUNT FOR THIS",
  "YOU HAVE SEEN WHAT CANNOT BE UNSEEN",
  "WITNESS THE NINE",
  "ANCIENT ROME FELL BECAUSE THEY SKIPPED VISITS"
];

// Grain texture overlay component
const GrainOverlay = ({ inverted = false }) => (
  <div
    style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      pointerEvents: 'none',
      zIndex: 9999,
      mixBlendMode: inverted ? 'overlay' : 'multiply',
      opacity: inverted ? 0.25 : 0.35,
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`
    }}
  />
);

// Document references (top corners)
const DocumentRefs = () => {
  const docRef = formatDocRef();

  return (
    <>
      {/* Top left */}
      <div
        style={{
          position: 'fixed',
          top: 16,
          left: 16,
          fontFamily: 'monospace',
          fontSize: 8,
          lineHeight: 1.8,
          opacity: 0.2,
          color: COLORS.fg
        }}
      >
        {docRef}<br />
        REV.12
      </div>
      {/* Top right */}
      <div
        style={{
          position: 'fixed',
          top: 16,
          right: 16,
          fontFamily: 'monospace',
          fontSize: 8,
          lineHeight: 1.8,
          opacity: 0.2,
          textAlign: 'right',
          color: COLORS.fg
        }}
      >
        40.6782° N<br />
        73.9442° W
      </div>
    </>
  );
};

// Corner marks (bottom corners)
const CornerMarks = () => (
  <>
    {/* Bottom left */}
    <div
      style={{
        position: 'fixed',
        bottom: 40,
        left: 16,
        fontFamily: 'monospace',
        fontSize: 7,
        opacity: 0.12,
        color: COLORS.fg
      }}
    >
      ◼
    </div>
    {/* Bottom right */}
    <div
      style={{
        position: 'fixed',
        bottom: 40,
        right: 16,
        fontFamily: 'monospace',
        fontSize: 7,
        letterSpacing: 0.5,
        opacity: 0.12,
        color: COLORS.fg
      }}
    >
      RR.1
    </div>
  </>
);

// Whisper component (bottom center)
const Whisper = ({ todayVisits }) => {
  const [whisperIndex, setWhisperIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setWhisperIndex(prev => (prev + 1) % WHISPERS.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const message = todayVisits >= DAILY_TARGET
    ? "THE 9 ARE COMPLETE"
    : WHISPERS[whisperIndex];

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 16,
        left: 16,
        right: 16,
        textAlign: 'center',
        fontFamily: 'monospace',
        fontSize: 7,
        letterSpacing: 1.5,
        opacity: 0.1,
        textTransform: 'uppercase',
        color: COLORS.fg
      }}
    >
      {message}
    </div>
  );
};

// Flash overlay for button press feedback
const FlashOverlay = ({ visible }) => (
  <div
    style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: COLORS.fg,
      opacity: visible ? 0.03 : 0,
      pointerEvents: 'none',
      transition: 'opacity 0.15s ease',
      zIndex: 100
    }}
  />
);

// Date stamp component
const DateStamp = () => (
  <div
    style={{
      fontSize: 9,
      letterSpacing: 1.5,
      opacity: 0.35,
      marginBottom: 12
    }}
  >
    {formatDateDisplay()}
  </div>
);

// The big number display
const TheNumber = ({ earnings, isPressed }) => (
  <div
    style={{
      marginLeft: -24,
      marginRight: -24,
      height: 160,
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'flex-end'
    }}
  >
    <div
      style={{
        fontSize: 220,
        fontWeight: 300,
        letterSpacing: -14,
        lineHeight: 0.78,
        transform: isPressed ? 'scale(0.98)' : 'scale(1)',
        transition: 'transform 0.1s ease',
        transformOrigin: 'bottom left'
      }}
    >
      {earnings}
    </div>
  </div>
);

// USD label and visit count
const USDLabel = ({ todayVisits }) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 40
    }}
  >
    <span
      style={{
        fontSize: 9,
        letterSpacing: 2,
        opacity: 0.3
      }}
    >
      USD
    </span>
    <span
      style={{
        fontFamily: 'monospace',
        fontSize: 9,
        letterSpacing: 0.5,
        opacity: 0.3
      }}
    >
      {todayVisits}/{DAILY_TARGET}
    </span>
  </div>
);

// Progress line
const ProgressLine = ({ todayVisits }) => {
  const progress = Math.min((todayVisits / DAILY_TARGET) * 100, 100);

  return (
    <div
      style={{
        position: 'relative',
        height: 1,
        backgroundColor: 'rgba(10,10,10,0.12)',
        marginBottom: 40
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          height: 1,
          width: `${progress}%`,
          backgroundColor: COLORS.fg,
          transition: 'width 0.3s ease'
        }}
      />
      {/* Target marker */}
      <div
        style={{
          position: 'absolute',
          top: -3,
          right: 0,
          width: 1,
          height: 7,
          backgroundColor: COLORS.fg,
          opacity: 0.25
        }}
      />
    </div>
  );
};

// The button
const TheButton = ({ onPress, isPressed, setIsPressed }) => {
  const [isHovered, setIsHovered] = useState(false);
  const inverted = isHovered || isPressed;

  return (
    <button
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onTouchStart={() => setIsPressed(true)}
      onTouchEnd={() => setIsPressed(false)}
      onClick={onPress}
      style={{
        display: 'block',
        width: '100%',
        maxWidth: 280,
        height: 64,
        margin: '0 auto 40px',
        border: `1px solid ${COLORS.fg}`,
        backgroundColor: inverted ? COLORS.fg : 'transparent',
        color: inverted ? COLORS.bg : COLORS.fg,
        fontSize: 10,
        fontFamily: "'Helvetica Neue', 'Arial', sans-serif",
        letterSpacing: 3,
        fontWeight: 400,
        cursor: 'pointer',
        transform: isPressed ? 'scale(0.98)' : 'scale(1)',
        transition: 'all 0.08s ease',
        outline: 'none'
      }}
    >
      LOG VISIT
    </button>
  );
};

// +80 indicator
const PlusEighty = () => (
  <div
    style={{
      textAlign: 'center',
      fontSize: 9,
      letterSpacing: 1,
      opacity: 0.18,
      marginBottom: 40
    }}
  >
    +80
  </div>
);

// Week visualization
const WeekViz = ({ weekVisits }) => {
  const dayLabels = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  const currentDayIndex = getDayOfWeek();

  return (
    <div
      style={{
        borderTop: '1px solid rgba(10,10,10,0.12)',
        paddingTop: 16,
        marginBottom: 12
      }}
    >
      <div
        style={{
          display: 'flex'
        }}
      >
        {dayLabels.map((label, index) => {
          const visits = weekVisits[index];
          const isFuture = index > currentDayIndex;
          const isCurrent = index === currentDayIndex;
          const hitTarget = visits >= DAILY_TARGET;

          return (
            <div
              key={label}
              style={{
                flex: 1,
                textAlign: 'center'
              }}
            >
              {/* Day number */}
              <div
                style={{
                  fontSize: 18,
                  fontWeight: hitTarget ? 500 : 300,
                  opacity: isFuture ? 0.2 : 1,
                  marginBottom: 4
                }}
              >
                {isFuture ? '—' : visits}
              </div>
              {/* Day label */}
              <div
                style={{
                  fontSize: 7,
                  letterSpacing: 1,
                  opacity: 0.4,
                  marginBottom: 4
                }}
              >
                {label}
              </div>
              {/* Current day dot */}
              {isCurrent && (
                <div
                  style={{
                    width: 3,
                    height: 3,
                    backgroundColor: COLORS.fg,
                    borderRadius: '50%',
                    margin: '0 auto'
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Stats row
const StatsRow = ({ weekEarnings, streak, lastWeekDelta }) => {
  const deltaDisplay = lastWeekDelta >= 0 ? `+${lastWeekDelta}` : `${lastWeekDelta}`;

  return (
    <div
      style={{
        display: 'flex',
        borderTop: '1px solid rgba(10,10,10,0.12)',
        padding: '12px 0'
      }}
    >
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 9, opacity: 0.35, letterSpacing: 0.5, marginBottom: 4 }}>
          WEEK
        </div>
        <div style={{ fontSize: 15, fontWeight: 400 }}>
          {weekEarnings}
        </div>
      </div>
      <div
        style={{
          flex: 1,
          borderLeft: '1px solid rgba(10,10,10,0.08)',
          paddingLeft: 12
        }}
      >
        <div style={{ fontSize: 9, opacity: 0.35, letterSpacing: 0.5, marginBottom: 4 }}>
          STREAK
        </div>
        <div style={{ fontSize: 15, fontWeight: 400 }}>
          {streak}
        </div>
      </div>
      <div
        style={{
          flex: 1,
          borderLeft: '1px solid rgba(10,10,10,0.08)',
          paddingLeft: 12
        }}
      >
        <div style={{ fontSize: 9, opacity: 0.35, letterSpacing: 0.5, marginBottom: 4 }}>
          Δ LW
        </div>
        <div style={{ fontSize: 15, fontWeight: 400 }}>
          {deltaDisplay}
        </div>
      </div>
    </div>
  );
};

// Micro trend chart
const TrendChart = ({ weekHistory }) => {
  const maxEarnings = Math.max(...weekHistory, WEEKLY_EARNINGS_TARGET);

  return (
    <div
      style={{
        display: 'flex',
        height: 20,
        gap: 2,
        margin: '14px 0 20px',
        opacity: 0.4
      }}
    >
      {weekHistory.map((earnings, index) => {
        const height = maxEarnings > 0 ? Math.max((earnings / maxEarnings) * 100, earnings > 0 ? 5 : 0) : 0;
        const isCurrentWeek = index === weekHistory.length - 1;

        return (
          <div
            key={index}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'flex-end'
            }}
          >
            <div
              style={{
                width: '100%',
                height: `${height}%`,
                minHeight: earnings > 0 ? 1 : 0,
                backgroundColor: COLORS.fg,
                opacity: isCurrentWeek ? 1 : 0.35
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

// Remaining display
const Remaining = ({ moneyOnTable }) => {
  if (moneyOnTable <= 0) return null;

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTop: '1px solid rgba(10,10,10,0.08)',
        paddingTop: 12,
        opacity: 0.4
      }}
    >
      <span style={{ fontSize: 9 }}>REMAINING</span>
      <span style={{ fontSize: 13 }}>{moneyOnTable}</span>
    </div>
  );
};

// Celebration overlay
const Celebration = ({ visible, todayEarnings, streak }) => {
  const [completionText] = useState(() =>
    COMPLETION_TEXTS[Math.floor(Math.random() * COMPLETION_TEXTS.length)]
  );

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: COLORS.bgInverted,
        color: COLORS.fgInverted,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        padding: 20
      }}
    >
      <GrainOverlay inverted />

      {/* Top row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: 'monospace',
          fontSize: 8,
          opacity: 0.25
        }}
      >
        <span>COMPLETE</span>
        <span>9/9</span>
      </div>

      {/* Center content */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        <div
          style={{
            fontSize: 160,
            fontWeight: 300,
            letterSpacing: -10,
            lineHeight: 0.8
          }}
        >
          {todayEarnings}
        </div>
        <div
          style={{
            fontSize: 9,
            letterSpacing: 2,
            opacity: 0.35,
            marginTop: 12
          }}
        >
          USD
        </div>
        <div
          style={{
            fontFamily: 'monospace',
            fontSize: 7,
            letterSpacing: 1.5,
            opacity: 0.2,
            marginTop: 32,
            maxWidth: 240,
            textAlign: 'center',
            textTransform: 'uppercase'
          }}
        >
          {completionText}
        </div>
      </div>

      {/* Bottom row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: 'monospace',
          fontSize: 7,
          opacity: 0.2
        }}
      >
        <span>DAY {streak + 1}</span>
        <span>{formatDateDisplay()}</span>
      </div>
    </div>
  );
};

// Main App component
export default function App() {
  const [data, setData] = useState(() => loadData());
  const [isPressed, setIsPressed] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  // Computed values
  const todayVisits = useMemo(() => getTodayVisits(data.visits), [data.visits]);
  const todayEarnings = todayVisits * RATE_PER_VISIT;
  const weekVisits = useMemo(() => getWeekVisits(data.visits), [data.visits]);
  const weekEarnings = useMemo(() => getWeekEarnings(data.visits), [data.visits]);
  const streak = useMemo(() => getCurrentStreak(data.visits), [data.visits]);
  const weekHistory = useMemo(() => getWeekHistory(data.visits, 8), [data.visits]);
  const lastWeekDelta = useMemo(() => getLastWeekDelta(data.visits), [data.visits]);
  const moneyOnTable = getMoneyOnTable(todayVisits);

  // Handle logging a visit
  const handleLogVisit = useCallback(() => {
    // Trigger flash
    setShowFlash(true);
    setTimeout(() => setShowFlash(false), 150);

    // Add visit
    const newData = addVisit(data);
    setData(newData);

    // Check for celebration (hitting 9)
    const newTodayVisits = getTodayVisits(newData.visits);
    if (newTodayVisits === DAILY_TARGET) {
      setTimeout(() => {
        setShowCelebration(true);
        setTimeout(() => setShowCelebration(false), 4000);
      }, 200);
    }
  }, [data]);

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: COLORS.bg,
        color: COLORS.fg,
        fontFamily: "'Helvetica Neue', 'Arial', sans-serif"
      }}
    >
      <GrainOverlay />
      <DocumentRefs />
      <CornerMarks />
      <Whisper todayVisits={todayVisits} />
      <FlashOverlay visible={showFlash} />
      <Celebration
        visible={showCelebration}
        todayEarnings={todayEarnings}
        streak={streak}
      />

      {/* Main content */}
      <div
        style={{
          maxWidth: 430,
          margin: '0 auto',
          padding: '64px 20px 20px',
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh'
        }}
      >
        <DateStamp />
        <TheNumber earnings={todayEarnings} isPressed={isPressed} />
        <USDLabel todayVisits={todayVisits} />
        <ProgressLine todayVisits={todayVisits} />
        <TheButton
          onPress={handleLogVisit}
          isPressed={isPressed}
          setIsPressed={setIsPressed}
        />
        <PlusEighty />

        {/* Flexible spacer */}
        <div style={{ flex: 1, minHeight: 20 }} />

        <WeekViz weekVisits={weekVisits} />
        <StatsRow
          weekEarnings={weekEarnings}
          streak={streak}
          lastWeekDelta={lastWeekDelta}
        />
        <TrendChart weekHistory={weekHistory} />
        <Remaining moneyOnTable={moneyOnTable} />

        {/* Bottom padding for whisper */}
        <div style={{ height: 60 }} />
      </div>
    </div>
  );
}
