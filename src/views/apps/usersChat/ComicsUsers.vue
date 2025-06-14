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
          :placeholder="$t('searchUsers')"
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
            </button>-->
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
                    <i class="fas fa-users text-white fs-6"></i>
                  </span>
                </div>
                <div>
                  <div class="text-gray-800 fw-bold fs-2">
                    {{ stats.totalUsers }}
                  </div>
                  <div class="text-gray-600 fs-7">
                    {{ $t("totalUsers") }}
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
                    <i class="fas fa-check-circle text-white fs-6"></i>
                  </span>
                </div>
                <div>
                  <div class="text-gray-800 fw-bold fs-2">
                    {{ stats.activeUsers }}
                  </div>
                  <div class="text-gray-600 fs-7">
                    {{ $t("verifiedUsers") }}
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
                    <i class="fas fa-calendar-check text-white fs-6"></i>
                  </span>
                </div>
                <div>
                  <div class="text-gray-800 fw-bold fs-2">
                    {{ stats.avgCompletion }}%
                  </div>
                  <div class="text-gray-600 fs-7">
                    {{ $t("avgCompletion") }}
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
                    <i class="fas fa-fire text-white fs-6"></i>
                  </span>
                </div>
                <div>
                  <div class="text-gray-800 fw-bold fs-2">
                    {{ stats.avgStreak }}
                  </div>
                  <div class="text-gray-600 fs-7">
                    {{ $t("avgStreak") }}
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
          :data="filteredData"
          :header="enhancedTableHeader"
          :checkbox-enabled="true"
          ref="usersTable"
          :totalPages="Number(dataVal)"
          @page-change="fetchUsers"
          :loading="load"
        >
          <!-- Name Column -->
          <template v-slot:user="{ row: user }">
            <div class="d-flex align-items-center">
              <div class="symbol symbol-40px symbol-circle me-3">
                <img
                  v-if="user.profile_photo"
                  :src="user.profile_photo"
                  alt="Profile"
                  class="rounded-circle"
                />
                <span
                  v-else
                  class="symbol-label bg-light-primary text-primary fs-6 fw-bold"
                >
                  {{ user.first_name?.charAt(0)
                  }}{{ user.last_name?.charAt(0) }}
                </span>
              </div>
              <div class="d-flex flex-column">
                <span class="text-gray-800 fw-bold"
                  >{{ user.first_name }} {{ user.last_name }}</span
                >
                <span class="text-gray-600 fs-7">{{ user.email }}</span>
              </div>
            </div>
          </template>

          <!-- Status Column -->
          <template v-slot:phone_verified_at="{ row: user }">
            <span
              class="badge"
              :class="
                user.phone_verified_at
                  ? 'badge-light-success'
                  : 'badge-light-danger'
              "
            >
              {{ user.phone_verified_at ? $t("active") : $t("inactive") }}
            </span>
          </template>
          <template v-slot:phone="{ row: user }">
            {{ user.phone }}
          </template>

          <!-- Routine Stats Column -->
          <!-- <template v-slot:routine_stats="{ row: user }">
            <div class="d-flex flex-column">
              <div class="d-flex align-items-center mb-1">
                <span class="text-gray-600 fs-7 me-2"
                  >{{ $t("completed") }}:</span
                >
                <span class="text-gray-800 fw-bold fs-7">{{
                  user.routine_stats?.completed || 0
                }}</span>
              </div>
              <div class="d-flex align-items-center">
                <span class="text-gray-600 fs-7 me-2">{{ $t("streak") }}:</span>
                <span class="text-gray-800 fw-bold fs-7">{{
                  user.routine_stats?.streak || 0
                }}</span>
              </div>
            </div>
          </template> -->

          <!-- Last Activity Column -->
          <template v-slot:updated_at="{ row: user }">
            <div class="d-flex flex-column">
              <span class="text-gray-800 fw-bold">{{
                formatDate(user.updated_at)
              }}</span>
              <span class="text-gray-600 fs-7">{{
                formatTime(user.updated_at)
              }}</span>
            </div>
          </template>

          <template v-slot:created_at="{ row: user }">
            <div class="d-flex flex-column">
              <span class="text-gray-800 fw-bold">{{
                formatDate(user.created_at)
              }}</span>
              <span class="text-gray-600 fs-7">{{
                formatTime(user.created_at)
              }}</span>
            </div>
          </template>

          <!-- Actions Column -->
          <template v-slot:actions="{ row: user }">
            <a
              href="#"
              class="btn btn-sm btn-light btn-active-light-primary"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              {{ $t("actions") }}
              <KTIcon icon-name="down" icon-class="fs-5 m-0" />
            </a>
            <div
              class="dropdown-menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg-light-primary fw-semibold fs-7 w-125px py-4"
              aria-labelledby="dropdownMenuButton"
            >
              <div class="menu-item px-3">
                <router-link
                  class="menu-link px-3 w-full"
                  :to="`/users/one/${user.id}`"
                >
                  {{ $t("show") }}
                </router-link>
              </div>
              <!-- <div class="menu-item px-3">
                <router-link
                  class="menu-link px-3 w-full"
                  :to="`/users/routines/${user.id}`"
                >
                  {{ $t("viewRoutines") }}
                </router-link>
              </div> -->
              <!-- <div class="menu-item px-3">
                <a
                  @click.prevent="editUser(user)"
                  class="menu-link px-3 w-full"
                >
                  {{ $t("edit") }}
                </a>
              </div> -->
              <div class="menu-item px-3">
                <a
                  @click.prevent="deleteUser(user.id)"
                  class="menu-link px-3 w-full"
                >
                  {{ $t("delete") }}
                </a>
              </div>
            </div>
          </template>
        </Datatable>
      </div>

      <!-- Calendar View -->
      <div v-else-if="viewMode === 'calendar'" class="calendar-container">
        <div class="row">
          <div class="col-12">
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">{{ $t("userActivityCalendar") }}</h3>
                <div class="card-toolbar">
                  <select
                    v-model="selectedUserForCalendar"
                    class="form-select form-select-sm w-200px"
                  >
                    <option value="">{{ $t("allUsers") }}</option>
                    <option
                      v-for="user in filteredData"
                      :key="user.id"
                      :value="user.id"
                    >
                      {{ user.first_name }} {{ user.last_name }}
                    </option>
                  </select>
                </div>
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
                    <div class="day-users">
                      <div
                        v-for="activity in day.activities"
                        :key="activity.user_id"
                        class="user-activity"
                        :class="activity.is_completed ? 'completed' : 'pending'"
                        :title="`${activity.user_name}: ${formatDate(activity.session_date)} - ${activity.is_completed ? 'Completed' : 'Pending'}`"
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

    <!-- Edit Modal -->
    <EditUserModal
      :user="currentUser"
      @close="currentUser = null"
      @update-user="updateUser"
    />
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted } from "vue";
import Datatable from "@/components/kt-datatable/KTDataTableV2.vue";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import EditUserModal from "@/components/modals/forms/EditUserModal.vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { format } from "date-fns";

const router = useRouter();
const { t, locale } = useI18n();

// State management
const load = ref(false);
const search = ref("");
const tableData = ref([]);
const selectedIds = ref([]);
const filteredData = ref([]);
const currentUser = ref(null);
const dataVal = ref();
const initaialdataVal = ref();
const dateRange = ref([]);
const activeFilter = ref("");
const viewMode = ref("table");
const selectedUserForCalendar = ref("");
const userActivities = ref([]);

const disabledAfterToday = (date) => {
  const now = new Date();
  // Zero out the time part to ensure accurate day-level comparison
  now.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  return date >= now;
};

// Statistics
const stats = ref({
  totalUsers: 0,
  activeUsers: 0,
  avgCompletion: 0,
  avgStreak: 0,
});

// Enhanced table headers with new columns
const enhancedTableHeader = ref([
  {
    columnName: "user",
    columnLabel: "user",
    sortEnabled: true,
    columnWidth: 200,
  },
  {
    columnName: "phone",
    columnLabel: "phone",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "phone_verified_at",
    columnLabel: "phone_verified_at",
    sortEnabled: true,
    columnWidth: 120,
  },
  // {
  //   columnName: "routine_stats",
  //   columnLabel: "routine_stats",
  //   sortEnabled: true,
  //   columnWidth: 150,
  // },
  {
    columnName: "updated_at",
    columnLabel: "updated_at",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "created_at",
    columnLabel: "created_at",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "actions",
    columnLabel: "actions",
    sortEnabled: false,
    columnWidth: 150,
  },
]);

// Calendar computed property
const calendarDays = computed(() => {
  if (!dateRange.value || dateRange.value.length !== 2) return [];

  const startDate = new Date(dateRange.value[0]);
  const endDate = new Date(dateRange.value[1]);
  const days = [];

  // Filter activities based on selected user
  const filteredActivities = selectedUserForCalendar.value
    ? userActivities.value.filter(
        (activity) => activity.user_id === selectedUserForCalendar.value,
      )
    : userActivities.value;

  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split("T")[0];
    const dayActivities = filteredActivities.filter((activity) =>
      activity.session_date?.startsWith(dateStr),
    );

    days.push({
      date: d.getDate(),
      fullDate: dateStr,
      activities: dayActivities,
      hasActivities: dayActivities.length > 0,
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
    fetchUsers(1, {
      startDate: dateRange.value[0],
      endDate: dateRange.value[1],
    });
  }
};

// Calendar day styling
const getCalendarDayClass = (day) => {
  const classes = [];
  if (day.hasActivities) classes.push("has-activities");
  if (day.fullDate === new Date().toISOString().split("T")[0])
    classes.push("today");
  return classes.join(" ");
};

// Calculate statistics
const calculateStats = () => {
  stats.value.totalUsers = tableData.value.length;
  stats.value.activeUsers = tableData.value.filter(
    (user) => user.phone_verified_at,
  ).length;

  // Calculate average completion rate and streak
  let totalCompletion = 0;
  let totalStreak = 0;
  let usersWithRoutines = 0;

  tableData.value.forEach((user) => {
    if (user.routine_stats) {
      totalCompletion += user.routine_stats.completion_rate || 0;
      totalStreak += user.routine_stats.streak || 0;
      usersWithRoutines++;
    }
  });

  stats.value.avgCompletion =
    usersWithRoutines > 0 ? Math.round(totalCompletion / usersWithRoutines) : 0;
  stats.value.avgStreak =
    usersWithRoutines > 0 ? Math.round(totalStreak / usersWithRoutines) : 0;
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
      `${import.meta.env.VITE_APP_API_URL_NEW}/users?${params}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();
    tableData.value = [...data.data.users];
    filteredData.value = [...tableData.value];
    dataVal.value = data.data.meta.total;
    calculateStats();
    load.value = false;
  } else {
    fetchUsers();
  }
}, 300);

// Handle item selection
const onItemSelect = (selectedItems) => {
  selectedIds.value = selectedItems;
};

// Sort table data
const sort = ({ label, order }) => {
  const reverse = order === "desc";
  filteredData.value.sort((a, b) => {
    let valueA = a[label] || "";
    let valueB = b[label] || "";

    // Handle date sorting
    if (label === "last_activity" || label === "created_at") {
      valueA = new Date(valueA);
      valueB = new Date(valueB);
      return reverse ? valueB - valueA : valueA - valueB;
    }

    // Handle nested object sorting (routine_stats)
    if (label === "routine_stats") {
      valueA = a.routine_stats?.completed || 0;
      valueB = b.routine_stats?.completed || 0;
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

// Fetch user activities for calendar view
const fetchUserActivities = async () => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/user-activities`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();
    userActivities.value = data.data || [];
  } catch (error) {
    console.error("Failed to fetch user activities:", error);
  }
};

// Enhanced fetch function with date filtering
const fetchUsers = async (page = 1, filters = {}) => {
  try {
    load.value = true;

    const params = new URLSearchParams({
      page: page.toString(),
    });

    if (filters.startDate && filters.endDate) {
      params.append("start_date", filters.startDate);
      params.append("end_date", filters.endDate);
    }

    if (search.value.length > 0) {
      params.append("search", search.value.toLowerCase());
    }

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/users?${params}`,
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
      if (response.status === 401) {
        localStorage.removeItem("authToken");
        router.replace("/");
      }
      throw new Error(errorData.message || "Failed to fetch users");
    }

    const data = await response.json();
    tableData.value = [...data.data.users];
    filteredData.value = [...tableData.value];
    dataVal.value = data.data.meta.total;
    initaialdataVal.value = dataVal.value;
    calculateStats();

    // Fetch activities if in calendar view
    if (viewMode.value === "calendar") {
      await fetchUserActivities();
    }

    load.value = false;
  } catch (error) {
    load.value = false;
    console.error("Failed to fetch data:", error);
    Swal.fire({
      title: t("error"),
      text: error.message || t("somethingWentWrong"),
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  }
};

// Delete a single user
const deleteUser = async (id) => {
  const confirmResult = await Swal.fire({
    title: t("areYouSure"),
    text: t("deleteUserConfirmation"),
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: t("yesDeleteIt"),
    cancelButtonText: t("noCancel"),
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/users/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      const result = await response.json();

      if (result.status) {
        await fetchUsers();
        Swal.fire({
          title: t("deleted"),
          text: t("userDeletedSuccess"),
          icon: "success",
          confirmButtonText: "OK",
          customClass: { confirmButton: "btn btn-primary" },
        });
      } else {
        throw new Error(result.message || t("deleteUserFailed"));
      }
    } catch (error) {
      console.error("Failed to delete user:", error);
      Swal.fire({
        title: t("error"),
        text: error.message || t("deleteUserFailed"),
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

// Delete multiple users
const multiDelete = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: t("areYouSure"),
    text: t("deleteMultipleUsersConfirmation", {
      count: selectedIds.value.length,
    }),
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: t("yesDeleteThem"),
    cancelButtonText: t("noCancel"),
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      const deletePromises = selectedIds.value.map((id) =>
        fetch(`${import.meta.env.VITE_APP_API_URL_NEW}/users/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }),
      );

      const responses = await Promise.all(deletePromises);
      const failedDeletions = responses.filter((response) => !response.ok);

      if (failedDeletions.length > 0) {
        const errorData = await failedDeletions[0].json();
        throw new Error(errorData.message || t("deleteSomeUsersFailed"));
      }

      await fetchUsers();
      selectedIds.value = [];

      Swal.fire({
        title: t("deleted"),
        text: t("usersDeletedSuccess"),
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      console.error("Failed to delete users:", error);
      Swal.fire({
        title: t("error"),
        text: error.message || t("deleteSomeUsersFailed"),
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

// Edit user
const editUser = (user) => {
  currentUser.value = { ...user };
};

// Update user
const updateUser = (updatedUser) => {
  const index = tableData.value.findIndex((item) => item.id === updatedUser.id);
  if (index !== -1) {
    tableData.value[index] = { ...updatedUser };
    filteredData.value = [...tableData.value];
  }
  currentUser.value = null;
};

// Initialize with current month
onMounted(() => {
  setQuickFilter("month");
});

// Watch for view mode changes
watch(viewMode, (newMode) => {
  if (newMode === "calendar") {
    fetchUserActivities();
  }
});

// Watch for data changes to recalculate stats
watch(
  [tableData, userActivities],
  () => {
    calculateStats();
  },
  { deep: true },
);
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
  min-height: 100px;
  border: 1px solid #e1e5e9;
  border-radius: 8px;
  padding: 8px;
  background-color: #f9f9f9;
  position: relative;
}

.calendar-day.has-activities {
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

.day-users {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
}

.user-activity {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
  margin: 1px;
}

.user-activity.completed {
  background-color: #50cd89;
}

.user-activity.pending {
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
