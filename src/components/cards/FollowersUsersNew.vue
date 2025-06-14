<template>
  <div class="card">
    <div class="card-header border-0 pt-6">
      <!-- Search Bar -->
      <div class="d-flex align-items-center position-relative my-1">
        <KTIcon
          icon-name="magnifier"
          icon-class="fs-1 position-absolute ms-6"
        />
        <input
          type="text"
          v-model="search"
          @input="debouncedSearch"
          class="form-control form-control-solid w-250px ps-15"
          :placeholder="$t('searchRoutine')"
        />
      </div>

      <!-- Enhanced Date/Time Tracking Toolbar -->
      <div class="card-toolbar">
        <div class="d-flex flex-wrap gap-3 align-items-center">
          <!-- Date Range Filter -->
          <div class="d-flex align-items-center flex-wrap">
            <label class="form-label me-2 mb-0">{{ $t("dateRange") }}:</label>
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="To"
              start-placeholder="Start date"
              end-placeholder="End date"
              value-format="YYYY-MM-DD"
              @change="onDateRangeChange"
              :disabled-date="disabledAfterToday"
              class="me-3"
            />
          </div>

          <!-- Quick Filter Buttons -->
          <div class="btn-group flex-wrap" role="group">
            <button
              type="button"
              class="btn btn-sm"
              :class="activeFilter === 'today' ? 'btn-primary' : 'btn-light'"
              @click="setQuickFilter('today')"
            >
              {{ $t("today") }}
            </button>
            <button
              type="button"
              class="btn btn-sm"
              :class="activeFilter === 'week' ? 'btn-primary' : 'btn-light'"
              @click="setQuickFilter('week')"
            >
              {{ $t("thisWeek") }}
            </button>
            <button
              type="button"
              class="btn btn-sm"
              :class="activeFilter === 'month' ? 'btn-primary' : 'btn-light'"
              @click="setQuickFilter('month')"
            >
              {{ $t("thisMonth") }}
            </button>
            <button
              type="button"
              class="btn btn-sm"
              :class="activeFilter === 'year' ? 'btn-primary' : 'btn-light'"
              @click="setQuickFilter('year')"
            >
              {{ $t("thisYear") }}
            </button>
          </div>

          <!-- View Toggle -->
          <div class="btn-group" role="group">
            <button
              type="button"
              class="btn btn-sm"
              :class="viewMode === 'table' ? 'btn-primary' : 'btn-light'"
              @click="viewMode = 'table'"
            >
              <i class="fas fa-table"></i> {{ $t("table") }}
            </button>
            <!-- <button
              type="button"
              class="btn btn-sm"
              :class="viewMode === 'calendar' ? 'btn-primary' : 'btn-light'"
              @click="viewMode = 'calendar'"
            >
              <i class="fas fa-calendar"></i> {{ $t("calendar") }}
            </button> -->
          </div>
        </div>
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="card-body pt-0">
      <div class="row g-3 mb-6">
        <div class="col-md-3">
          <div class="card bg-light-primary">
            <div class="card-body py-4">
              <div class="d-flex align-items-center">
                <div class="symbol symbol-40px me-3">
                  <span class="symbol-label bg-primary">
                    <i class="fas fa-check text-white fs-6"></i>
                  </span>
                </div>
                <div>
                  <div class="text-gray-800 fw-bold fs-2">
                    {{ stats.completed }}
                  </div>
                  <div class="text-gray-600 fs-7">
                    {{ $t("completedToday") }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card bg-light-success">
            <div class="card-body py-4">
              <div class="d-flex align-items-center">
                <div class="symbol symbol-40px me-3">
                  <span class="symbol-label bg-success">
                    <i class="fas fa-calendar-week text-white fs-6"></i>
                  </span>
                </div>
                <div>
                  <div class="text-gray-800 fw-bold fs-2">
                    {{ stats.weeklyAvg }}%
                  </div>
                  <div class="text-gray-600 fs-7">
                    {{ $t("weeklyCompletion") }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card bg-light-warning">
            <div class="card-body py-4">
              <div class="d-flex align-items-center">
                <div class="symbol symbol-40px me-3">
                  <span class="symbol-label bg-warning">
                    <i class="fas fa-calendar-alt text-white fs-6"></i>
                  </span>
                </div>
                <div>
                  <div class="text-gray-800 fw-bold fs-2">
                    {{ stats.monthlyAvg }}%
                  </div>
                  <div class="text-gray-600 fs-7">
                    {{ $t("monthlyCompletion") }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card bg-light-info">
            <div class="card-body py-4">
              <div class="d-flex align-items-center">
                <div class="symbol symbol-40px me-3">
                  <span class="symbol-label bg-info">
                    <i class="fas fa-chart-line text-white fs-6"></i>
                  </span>
                </div>
                <div>
                  <div class="text-gray-800 fw-bold fs-2">
                    {{ stats.streak }}
                  </div>
                  <div class="text-gray-600 fs-7">
                    {{ $t("currentStreak") }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Table View -->
      <div v-if="viewMode === 'table'">
        <Datatable
          @on-items-select="onItemSelect"
          @on-sort="sort"
          :data="tableData"
          :header="enhancedTableHeader"
          :checkbox-enabled="false"
          ref="followersTable"
          :totalPages="Number(dataVal)"
          @page-change="fetchFollowers"
          :loading="load"
        >
          <!-- Enhanced Column Templates -->
          <template v-slot:session_date="{ row: follower }">
            <div class="d-flex flex-column">
              <span class="text-gray-800 fw-bold">{{
                formatDate(follower?.session_date)
              }}</span>
              <span class="text-gray-600 fs-7">{{
                formatTime(follower?.session_date)
              }}</span>
            </div>
          </template>

          <template v-slot:is_completed="{ row: follower }">
            <span
              class="badge"
              :class="
                follower?.is_completed
                  ? 'badge-light-success'
                  : 'badge-light-danger'
              "
            >
              {{ follower?.is_completed ? $t("completed") : $t("pending") }}
            </span>
          </template>

          <template v-slot:is_completed_shampoo="{ row: follower }">
            <span
              class="badge badge-sm"
              :class="
                follower?.is_completed_shampoo
                  ? 'badge-light-success'
                  : 'badge-light-warning'
              "
            >
              {{ follower?.is_completed_shampoo ? "✓" : "○" }}
            </span>
          </template>

          <template v-slot:is_completed_conditioner="{ row: follower }">
            <span
              class="badge badge-sm"
              :class="
                follower?.is_completed_conditioner
                  ? 'badge-light-success'
                  : 'badge-light-warning'
              "
            >
              {{ follower?.is_completed_conditioner ? "✓" : "○" }}
            </span>
          </template>

          <template v-slot:is_completed_moisturizer="{ row: follower }">
            <span
              class="badge badge-sm"
              :class="
                follower?.is_completed_moisturizer
                  ? 'badge-light-success'
                  : 'badge-light-warning'
              "
            >
              {{ follower?.is_completed_moisturizer ? "✓" : "○" }}
            </span>
          </template>

          <template v-slot:completion_rate="{ row: follower }">
            <div class="d-flex align-items-center">
              <div class="progress h-6px w-100px me-2">
                <div
                  class="progress-bar bg-primary"
                  :style="`width: ${calculateCompletionRate(follower)}%`"
                ></div>
              </div>
              <span class="fs-7 text-gray-600"
                >{{ calculateCompletionRate(follower) }}%</span
              >
            </div>
          </template>

          <template v-slot:day_of_week="{ row: follower }">
            <span class="badge badge-light">{{
              getDayOfWeek(follower?.session_date)
            }}</span>
          </template>
        </Datatable>
      </div>

      <!-- Calendar View -->
      <div v-else-if="viewMode === 'calendar'" class="calendar-container">
        <div class="row">
          <div class="col-12">
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">{{ $t("routineCalendar") }}</h3>
              </div>
              <div class="card-body">
                <div id="calendar-grid" class="calendar-grid">
                  <div
                    v-for="(day, index) in calendarDays"
                    :key="index"
                    class="calendar-day"
                    :class="getCalendarDayClass(day)"
                  >
                    <div class="day-number">{{ day.date }}</div>
                    <div class="day-routines">
                      <div
                        v-for="routine in day.routines"
                        :key="routine.id"
                        class="routine-dot"
                        :class="routine.is_completed ? 'completed' : 'pending'"
                        :title="`${routine.session_date}: ${routine.is_completed ? 'Completed' : 'Pending'}`"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted } from "vue";
import Datatable from "@/components/kt-datatable/KTDataTableV2.vue";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";

const load = ref(false);
const route = useRoute();
const { t, locale } = useI18n();

const search = ref("");
const tableData = ref([]);
const selectedIds = ref([]);
const filteredData = ref([]);
const dataVal = ref();
const initaialdataVal = ref();
const dateRange = ref([]);
const activeFilter = ref("");
const viewMode = ref("table");

// Statistics
const stats = ref({
  completed: 0,
  weeklyAvg: 0,
  monthlyAvg: 0,
  streak: 0,
});

// Enhanced table headers with new columns
const enhancedTableHeader = ref([
  {
    columnName: "session_date",
    columnLabel: "session_date",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "day_of_week",
    columnLabel: "day_of_week",
    sortEnabled: false,
    columnWidth: 100,
  },
  {
    columnName: "is_completed",
    columnLabel: "is_completed",
    sortEnabled: true,
    columnWidth: 120,
  },
  {
    columnName: "completion_rate",
    columnLabel: "completion_rate",
    sortEnabled: false,
    columnWidth: 150,
  },
  {
    columnName: "is_completed_shampoo",
    columnLabel: "is_completed_shampoo",
    sortEnabled: false,
    columnWidth: 80,
  },
  {
    columnName: "is_completed_conditioner",
    columnLabel: "is_completed_conditioner",
    sortEnabled: false,
    columnWidth: 80,
  },
  {
    columnName: "is_completed_moisturizer",
    columnLabel: "is_completed_moisturizer",
    sortEnabled: false,
    columnWidth: 80,
  },
]);

const disabledAfterToday = (date) => {
  const now = new Date();
  // Zero out the time part to ensure accurate day-level comparison
  now.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  return date >= now;
};

// Calendar computed property
const calendarDays = computed(() => {
  if (!dateRange.value || dateRange.value.length !== 2) return [];

  const startDate = new Date(dateRange.value[0]);
  const endDate = new Date(dateRange.value[1]);
  const days = [];

  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split("T")[0];
    const dayRoutines = tableData.value.filter((routine) =>
      routine.session_date?.startsWith(dateStr),
    );

    days.push({
      date: d.getDate(),
      fullDate: dateStr,
      routines: dayRoutines,
      hasRoutines: dayRoutines.length > 0,
    });
  }

  return days;
});

// Date formatting functions
const formatDate = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString(locale.value, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatTime = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleTimeString(locale.value, {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getDayOfWeek = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString(locale.value, {
    weekday: "short",
  });
};

// Calculate completion rate for individual routine
const calculateCompletionRate = (routine) => {
  if (!routine) return 0;
  const total = 3; // shampoo, conditioner, moisturizer
  const completed = [
    routine.is_completed_shampoo,
    routine.is_completed_conditioner,
    routine.is_completed_moisturizer,
  ].filter(Boolean).length;

  return Math.round((completed / total) * 100);
};

// Quick filter functions
const setQuickFilter = (filter) => {
  activeFilter.value = filter;
  const now = new Date();

  switch (filter) {
    case "today":
      const today = now.toISOString().split("T")[0];
      dateRange.value = [today, today];
      break;
    case "week":
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - now.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      dateRange.value = [
        weekStart.toISOString().split("T")[0],
        weekEnd.toISOString().split("T")[0],
      ];
      break;
    case "month":
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      dateRange.value = [
        monthStart.toISOString().split("T")[0],
        monthEnd.toISOString().split("T")[0],
      ];
      break;
    case "year":
      const yearStart = new Date(now.getFullYear(), 0, 1);
      const yearEnd = new Date(now.getFullYear(), 11, 31);
      dateRange.value = [
        yearStart.toISOString().split("T")[0],
        yearEnd.toISOString().split("T")[0],
      ];
      break;
  }

  onDateRangeChange();
};

// Date range change handler
const onDateRangeChange = () => {
  if (dateRange.value && dateRange.value.length === 2) {
    fetchFollowers(1, {
      startDate: dateRange.value[0],
      endDate: dateRange.value[1],
    });
  }
};

// Calendar day styling
const getCalendarDayClass = (day) => {
  const classes = [];
  if (day.hasRoutines) classes.push("has-routines");
  if (day.fullDate === new Date().toISOString().split("T")[0])
    classes.push("today");
  return classes.join(" ");
};

// Calculate statistics
const calculateStats = () => {
  const now = new Date();
  const today = now.toISOString().split("T")[0];

  // Today's completed routines
  stats.value.completed = tableData.value.filter(
    (routine) =>
      routine.session_date?.startsWith(today) && routine.is_completed,
  ).length;

  // Weekly completion rate
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  const weekRoutines = tableData.value.filter((routine) => {
    const routineDate = new Date(routine.session_date);
    return routineDate >= weekStart && routineDate <= now;
  });
  const weekCompleted = weekRoutines.filter((r) => r.is_completed).length;
  stats.value.weeklyAvg =
    weekRoutines.length > 0
      ? Math.round((weekCompleted / weekRoutines.length) * 100)
      : 0;

  // Monthly completion rate
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthRoutines = tableData.value.filter((routine) => {
    const routineDate = new Date(routine.session_date);
    return routineDate >= monthStart && routineDate <= now;
  });
  const monthCompleted = monthRoutines.filter((r) => r.is_completed).length;
  stats.value.monthlyAvg =
    monthRoutines.length > 0
      ? Math.round((monthCompleted / monthRoutines.length) * 100)
      : 0;

  // Calculate streak
  let streak = 0;
  const sortedRoutines = [...tableData.value].sort(
    (a, b) => new Date(b.session_date) - new Date(a.session_date),
  );

  for (const routine of sortedRoutines) {
    if (routine.is_completed) {
      streak++;
    } else {
      break;
    }
  }
  stats.value.streak = streak;
};

// Enhanced debounced search
const debouncedSearch = debounce(async () => {
  if (search.value.length > 2) {
    load.value = true;
    const lowerSearch = search.value.toLowerCase();
    const params = new URLSearchParams({
      search: lowerSearch,
    });

    if (dateRange.value && dateRange.value.length === 2) {
      params.append("start_date", dateRange.value[0]);
      params.append("end_date", dateRange.value[1]);
    }

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/users/${route.params.id}/routine-schedules?${params}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();
    tableData.value = [...data.data.routine_schedules];
    dataVal.value = data.data.meta.total;
    calculateStats();
    load.value = false;
  } else {
    tableData.value = [...filteredData.value];
    dataVal.value = initaialdataVal.value;
    calculateStats();
  }
}, 300);

// Handle item selection
const onItemSelect = (selectedItems) => {
  selectedIds.value = selectedItems;
};

// Sort table data
const sort = ({ label, order }) => {
  const reverse = order === "desc";
  tableData.value.sort((a, b) => {
    let valueA = a[label] || "";
    let valueB = b[label] || "";

    // Handle date sorting
    if (label === "session_date") {
      valueA = new Date(valueA);
      valueB = new Date(valueB);
      return reverse ? valueB - valueA : valueA - valueB;
    }

    // Handle boolean sorting
    if (typeof valueA === "boolean") {
      return reverse ? valueB - valueA : valueA - valueB;
    }

    return reverse
      ? valueB.toString().localeCompare(valueA.toString())
      : valueA.toString().localeCompare(valueB.toString());
  });
};

// Enhanced fetch function with date filtering
const fetchFollowers = async (page = 1, filters = {}) => {
  try {
    load.value = true;

    const params = new URLSearchParams({
      page: page.toString(),
    });

    if (filters.startDate && filters.endDate) {
      params.append("start_date", filters.startDate);
      params.append("end_date", filters.endDate);
    }

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/users/${route.params.id}/routine-schedules?${params}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error response:", response.status, errorData);
      throw new Error(errorData.message || t("fetchFollowersFailed"));
    }

    const data = await response.json();
    tableData.value = [...data.data.routine_schedules];
    filteredData.value = [...tableData.value];
    dataVal.value = data.data.meta.total;
    initaialdataVal.value = dataVal.value;
    calculateStats();

    load.value = false;
  } catch (error) {
    load.value = false;
    console.error("Error fetching data:", error);
    Swal.fire({
      title: t("error"),
      text: error.message || t("somethingWentWrong"),
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  }
};

// Initialize with current month
onMounted(() => {
  setQuickFilter("month");
});

// Watch for data changes to recalculate stats
watch(tableData, calculateStats, { deep: true });
</script>

<style scoped>
.badge-light-success {
  background-color: #e8fff3;
  color: #50cd89;
}

.badge-light-danger {
  background-color: #fff5f8;
  color: #f1416c;
}

.badge-light-warning {
  background-color: #fff8dd;
  color: #f6c000;
}

.symbol-circle img {
  border-radius: 50%;
  object-fit: cover;
}

.calendar-container {
  margin-top: 20px;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 10px;
  padding: 20px;
}

.calendar-day {
  min-height: 80px;
  border: 1px solid #e1e5e9;
  border-radius: 8px;
  padding: 8px;
  background-color: #f9f9f9;
  position: relative;
}

.calendar-day.has-routines {
  background-color: #e8f4fd;
  border-color: #009ef7;
}

.calendar-day.today {
  background-color: #fff5f8;
  border-color: #f1416c;
  font-weight: bold;
}

.day-number {
  font-weight: 600;
  color: #181c32;
  margin-bottom: 4px;
}

.day-routines {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
}

.routine-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}

.routine-dot.completed {
  background-color: #50cd89;
}

.routine-dot.pending {
  background-color: #f1416c;
}

.progress {
  background-color: #f1f3f6;
}

.btn-group .btn {
  border-radius: 6px;
  margin-right: 2px;
}

@media (max-width: 768px) {
  .calendar-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
