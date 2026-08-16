import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api, withRetry, apiErrorMessage } from "../../services/api";

export const fetchTimetable = createAsyncThunk(
  "schedule/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await withRetry(() => api.get("/timetable"));
      return data;
    } catch (err) {
      return rejectWithValue(apiErrorMessage(err));
    }
  }
);

const initialState = { items: [], originalItems: [], lastAutoFix: [], status: "idle", error: null };

function toMinutes(t) { const [h, m] = t.split(":").map(Number); return h * 60 + m; }
function overlaps(a, b) {
  return a.day === b.day && a.room === b.room && toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end);
}
function timeOverlap(a, b) {
  return a.day === b.day && toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end);
}

// Extra candidate rooms beyond whatever's already in the data, so there's
// somewhere to move a clashing session to.
const ROOM_POOL = ["Rm 1", "Rm 2", "Rm 3", "Rm 4", "Rm 5", "Rm 6", "Rm 7", "Lab 1", "Lab 2", "Lab 3"];

const scheduleSlice = createSlice({
  name: "schedule",
  initialState,
  reducers: {
    // Walks sessions in day/time order; whenever one clashes with an
    // already-placed session in the same room, moves it to the first free
    // room from ROOM_POOL for that day/time slot.
    resolveConflicts(state) {
      const sorted = [...state.items].sort((a, b) =>
        a.day === b.day ? toMinutes(a.start) - toMinutes(b.start) : a.day.localeCompare(b.day)
      );
      const placed = [];
      const moves = [];
      for (const original of sorted) {
        let item = original;
        const clashes = placed.some((p) => overlaps(p, item));
        if (clashes) {
          const freeRoom = ROOM_POOL.find(
            (room) => room !== item.room && !placed.some((p) => p.room === room && timeOverlap(p, item))
          );
          if (freeRoom) {
            moves.push({ id: item.id, subject: item.subject, day: item.day, from: item.room, to: freeRoom });
            item = { ...item, room: freeRoom };
          }
        }
        placed.push(item);
      }
      state.items = placed;
      state.lastAutoFix = moves;
    },
    resetTimetable(state) {
      state.items = state.originalItems.map((i) => ({ ...i }));
      state.lastAutoFix = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTimetable.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchTimetable.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
        state.originalItems = action.payload.map((i) => ({ ...i }));
      })
      .addCase(fetchTimetable.rejected, (state, action) => { state.status = "failed"; state.error = action.payload; });
  },
});

export const { resolveConflicts, resetTimetable } = scheduleSlice.actions;
export default scheduleSlice.reducer;

// Selector: returns a Set of timetable item ids that clash on day+room+time.
export const selectConflictIds = (state) => {
  const items = state.schedule.items;
  const flagged = new Set();
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (overlaps(items[i], items[j])) { flagged.add(items[i].id); flagged.add(items[j].id); }
    }
  }
  return flagged;
};