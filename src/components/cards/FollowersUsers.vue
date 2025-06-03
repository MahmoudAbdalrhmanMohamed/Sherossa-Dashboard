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
      <!-- Toolbar -->
      <div class="card-toolbar">
        <div
          v-if="!selectedIds.length"
          class="d-flex justify-content-end"
          data-kt-customer-table-toolbar="base"
        >
          <div>
            <el-date-picker
              v-model="date"
              type="months"
              placeholder="Pick one or more months"
              :disabled-date="disabledAfterCurrentMonth"
              value-format="YYYY-MM-DD"
            />
          </div>
        </div>
        <div
          v-else
          class="d-flex justify-content-end align-items-center"
          data-kt-customer-table-toolbar="selected"
        ></div>
      </div>
    </div>

    <!-- Table -->
    <div class="card-body pt-0">
      <Datatable
        @on-items-select="onItemSelect"
        @on-sort="sort"
        :data="tableData"
        :header="tableHeader"
        :checkbox-enabled="false"
        ref="followersTable"
        :totalPages="Number(dataVal)"
        @page-change="fetchFollowers"
        :loading="load"
      >
        <!-- Name Column -->
        <template v-slot:is_completed="{ row: follower }">
          {{ follower?.is_completed ? $t("yes") : $t("no") }}
        </template>
        <template v-slot:session_date="{ row: follower }">
          {{ follower?.session_date }}
        </template>
        <template v-slot:is_completed_shampoo="{ row: follower }">
          {{ follower?.is_completed_shampoo ? $t("yes") : $t("no") }}
        </template>
        <template v-slot:is_completed_conditioner="{ row: follower }">
          {{ follower?.is_completed_conditioner ? $t("yes") : $t("no") }}
        </template>
        <template v-slot:is_completed_moisturizer="{ row: follower }">
          {{ follower?.is_completed_moisturizer ? $t("yes") : $t("no") }}
        </template>
      </Datatable>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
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

// Table headers
const tableHeader = ref([
  {
    columnName: "is_completed",
    columnLabel: "is_completed",
    sortEnabled: false,
    columnWidth: 75,
  },
  {
    columnName: "session_date",
    columnLabel: "session_date",
    sortEnabled: false,
    columnWidth: 75,
  },
  {
    columnName: "is_completed_shampoo",
    columnLabel: "is_completed_shampoo",
    sortEnabled: false,
    columnWidth: 75,
  },
  {
    columnName: "is_completed_conditioner",
    columnLabel: "is_completed_conditioner",
    sortEnabled: false,
    columnWidth: 75,
  },
  {
    columnName: "is_completed_moisturizer",
    columnLabel: "is_completed_moisturizer",
    sortEnabled: false,
    columnWidth: 75,
  },
]);

const date = ref();
const disabledAfterCurrentMonth = (date) => {
  const now = new Date();
  return (
    date.getFullYear() > now.getFullYear() ||
    (date.getFullYear() === now.getFullYear() &&
      date.getMonth() > now.getMonth())
  );
};

// Format date
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString(locale.value);
};

const debouncedSearch = debounce(async () => {
  if (search.value.length > 2) {
    load.value = true;
    const lowerSearch = search.value.toLowerCase();
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/users/${route.params.id}/routine-schedules?search=${lowerSearch}`,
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
    load.value = false;
  } else {
    tableData.value = [...filteredData.value];
    dataVal.value = initaialdataVal.value;
  }
}, 100);

// Handle item selection
const onItemSelect = (selectedItems) => {
  selectedIds.value = selectedItems;
};

// Sort table data
const sort = ({ label, order }) => {
  const reverse = order === "desc";
  filteredData.value.sort((a, b) => {
    const valueA = a[label] || "";
    const valueB = b[label] || "";

    return reverse
      ? valueB.localeCompare(valueA)
      : valueA.localeCompare(valueB);
  });
};

const fetchFollowers = async (page = 1) => {
  try {
    load.value = true;

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/users/${route.params.id}/routine-schedules?page=${page}`,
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

// Fetch initial data
fetchFollowers();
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

.symbol-circle img {
  border-radius: 50%;
  object-fit: cover;
}
</style>
