<template>
  <div v-if="!loading">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      @submit.prevent="onSubmit"
    >
      <div class="modal-body py-10">
        <!-- Image Upload -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("image")
          }}</label>
          <el-form-item prop="image">
            <el-upload
              v-model:file-list="formData.image"
              class="upload-demo"
              :limit="1"
              :auto-upload="false"
              list-type="picture-card"
            >
              <el-button type="primary">{{ $t("upload") }}</el-button>
            </el-upload>
          </el-form-item>
          <img
            v-if="formData.existing_image"
            :src="formData.existing_image"
            alt="Current Image"
            class="mt-2 w-32 h-32 object-cover rounded-lg"
          />
        </div>

        <!-- Name -->
        <div
          class="flex justify-center items-center gap-5 md:flex-row flex-col"
        >
          <div class="w-full" v-for="lang in languages" :key="lang.code">
            <div class="w-full mb-5">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t(`name.${lang.code}`)
              }}</label>
              <el-form-item :prop="`names.${lang.code}`">
                <el-input
                  class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
                  v-model="formData.names[lang.code]"
                  autocomplete="off"
                />
              </el-form-item>
            </div>

            <div class="w-full mb-5">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t(`tip.${lang.code}`)
              }}</label>
              <el-form-item :prop="`tips.${lang.code}`">
                <el-input
                  class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
                  v-model="formData.tips[lang.code]"
                  autocomplete="off"
                />
              </el-form-item>
            </div>
          </div>
        </div>
        <!-- Number of Washes -->
        <div class="w-full mb-5">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("number_of_washes")
          }}</label>
          <el-form-item prop="washes_count">
            <el-input-number
              v-model="formData.washes_count"
              :min="1"
              :max="50"
              class="w-full"
            />
          </el-form-item>
        </div>

        <!-- Categories Select -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("categories")
          }}</label>
          <el-form-item prop="category_id">
            <el-select
              v-model="formData.category_id"
              :placeholder="$t('select_category')"
              size="large"
              class="w-full"
              filterable
              remote
              :remote-method="fetchCategories"
              @popup-scroll="fetchMoreCategories"
            >
              <el-option
                v-for="category in categories"
                :key="category.id"
                :label="category.name"
                :value="category.id"
              />
            </el-select>
          </el-form-item>
        </div>

        <!-- Capacities Select -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("capacities")
          }}</label>
          <el-form-item prop="capacity_id">
            <el-select
              v-model="formData.capacity_id"
              :placeholder="$t('select_capacity')"
              size="large"
              class="w-full"
              filterable
              remote
              :remote-method="fetchCapacities"
              @popup-scroll="fetchMoreCapacities"
            >
              <el-option
                v-for="capacity in capacities"
                :key="capacity.id"
                :label="capacity.name"
                :value="capacity.id"
              />
            </el-select>
          </el-form-item>
        </div>

        <!-- Shampoo Select -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("shampoo")
          }}</label>
          <el-form-item prop="shampoo_id">
            <el-select
              v-model="formData.shampoo_id"
              :placeholder="$t('select_shampoo')"
              size="large"
              class="w-full"
              filterable
              remote
              :remote-method="fetchShampoos"
              @popup-scroll="fetchMoreShampoos"
            >
              <el-option
                v-for="shampoo in shampoos"
                :key="shampoo.id"
                :label="shampoo.name"
                :value="shampoo.id"
              />
            </el-select>
          </el-form-item>
        </div>

        <!-- Conditional Select -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("conditional")
          }}</label>
          <el-form-item prop="conditional_id">
            <el-select
              v-model="formData.conditional_id"
              :placeholder="$t('select_conditional')"
              size="large"
              class="w-full"
              filterable
              remote
              :remote-method="fetchConditionals"
              @popup-scroll="fetchMoreConditionals"
            >
              <el-option
                v-for="conditional in conditionals"
                :key="conditional.id"
                :label="conditional.name"
                :value="conditional.id"
              />
            </el-select>
          </el-form-item>
        </div>

        <!-- Oil Select (Optional) -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("oil") + " (" + $t("optional") + ")"
          }}</label>
          <el-form-item prop="oil_id">
            <el-select
              v-model="formData.oil_id"
              :placeholder="$t('select_oil')"
              size="large"
              class="w-full"
              filterable
              remote
              :remote-method="fetchOils"
              @popup-scroll="fetchMoreOils"
              clearable
            >
              <el-option
                v-for="oil in oils"
                :key="oil.id"
                :label="oil.name"
                :value="oil.id"
              />
            </el-select>
          </el-form-item>
        </div>

        <!-- Cream Select (Optional) -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("cream") + " (" + $t("optional") + ")"
          }}</label>
          <el-form-item prop="cream_id">
            <el-select
              v-model="formData.cream_id"
              :placeholder="$t('select_cream')"
              size="large"
              class="w-full"
              filterable
              remote
              :remote-method="fetchCreams"
              @popup-scroll="fetchMoreCreams"
              clearable
            >
              <el-option
                v-for="cream in creams"
                :key="cream.id"
                :label="cream.name"
                :value="cream.id"
              />
            </el-select>
          </el-form-item>
        </div>
      </div>

      <button
        class="btn btn-lg btn-primary text-center flex justify-center items-center w-full"
        :data-kt-indicator="loading ? 'on' : null"
        type="submit"
      >
        <span v-if="!loading">{{ $t("update") }}</span>
        <span v-if="loading" class="indicator-progress">
          {{ $t("pleaseWait") }}
          <span
            class="spinner-border spinner-border-sm align-middle ms-2"
          ></span>
        </span>
      </button>
    </el-form>

    <el-dialog v-model="dialogVisible">
      <img w-full :src="dialogImageUrl" alt="Preview Image" />
    </el-dialog>
  </div>

  <div v-else class="w-screen h-screen grid place-items-center">
    <span class="loader"></span>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import Swal from "sweetalert2";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useFetch } from "@vueuse/core";

const { t, locale } = useI18n();
const route = useRoute();

const formRef = ref(null);
const dialogImageUrl = ref(null);
const dialogVisible = ref(null);
const loading = ref(false);

const router = useRouter();

const formData = ref({
  names: {},
  tips: {},
  washes_count: 1,
  image: [],
  existing_image: "",
  category_id: "",
  capacity_id: "",
  shampoo_id: "",
  conditional_id: "",
  oil_id: null,
  cream_id: null,
});

const rules = ref({
  names: Object.fromEntries(
    languages.map(({ code }) => [
      code,
      {
        required: true,
        message: `${code} Name is required`,
        min: 4,
        trigger: "blur",
      },
    ]),
  ),
  washes_count: [
    {
      required: true,
      message: "Number of washes is required",
      trigger: "blur",
    },
  ],
  category_id: [
    { required: true, message: "Category is required", trigger: "change" },
  ],
  capacity_id: [
    { required: true, message: "Capacity is required", trigger: "change" },
  ],
  shampoo_id: [
    { required: true, message: "Shampoo is required", trigger: "change" },
  ],
  conditional_id: [
    { required: true, message: "Conditional is required", trigger: "change" },
  ],
});

// For categories
const categories = ref([]);
const categoriesPage = ref(1);
const categoriesTotalPages = ref(1);
const categoriesSearchQuery = ref("");

// For capacities
const capacities = ref([]);
const capacitiesPage = ref(1);
const capacitiesTotalPages = ref(1);
const capacitiesSearchQuery = ref("");

// For shampoos
const shampoos = ref([]);
const shampoosPage = ref(1);
const shampoosTotalPages = ref(1);
const shampoosSearchQuery = ref("");

// For conditionals
const conditionals = ref([]);
const conditionalsPage = ref(1);
const conditionalsTotalPages = ref(1);
const conditionalsSearchQuery = ref("");

// For oils
const oils = ref([]);
const oilsPage = ref(1);
const oilsTotalPages = ref(1);
const oilsSearchQuery = ref("");

// For creams
const creams = ref([]);
const creamsPage = ref(1);
const creamsTotalPages = ref(1);
const creamsSearchQuery = ref("");

// Fetch categories with search and pagination
const fetchCategories = async (search = "") => {
  categoriesSearchQuery.value = search;
  categoriesPage.value = 1;

  try {
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/categories?search=${search}&page=${categoriesPage.value}`,
      {
        method: "GET",
        headers: {
          "X-Localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    categories.value = [...data.value.data.data];
    categoriesTotalPages.value = data.value.data.total_pages;
  } catch (error) {
    console.error("Error fetching categories:", error);
  }
};

// Fetch more categories
const fetchMoreCategories = async () => {
  if (categoriesPage.value < categoriesTotalPages.value) {
    categoriesPage.value += 1;
    try {
      const { data } = await useFetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/categories?search=${categoriesSearchQuery.value}&page=${categoriesPage.value}`,
        {
          method: "GET",
          headers: {
            "X-Localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      ).json();

      categories.value.push(...data.value.data.data);
    } catch (error) {
      console.error("Error fetching more categories:", error);
    }
  }
};

// Similar functions for other options (capacities, shampoos, etc.)
const fetchCapacities = async (search = "") => {
  capacitiesSearchQuery.value = search;
  capacitiesPage.value = 1;

  try {
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/capacities?search=${search}&page=${capacitiesPage.value}`,
      {
        method: "GET",
        headers: {
          "X-Localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    capacities.value = [...data.value.data.data];
    capacitiesTotalPages.value = data.value.data.total_pages;
  } catch (error) {
    console.error("Error fetching capacities:", error);
  }
};

const fetchMoreCapacities = async () => {
  if (capacitiesPage.value < capacitiesTotalPages.value) {
    capacitiesPage.value += 1;
    try {
      const { data } = await useFetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/capacities?search=${capacitiesSearchQuery.value}&page=${capacitiesPage.value}`,
        {
          method: "GET",
          headers: {
            "X-Localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      ).json();

      capacities.value.push(...data.value.data.data);
    } catch (error) {
      console.error("Error fetching more capacities:", error);
    }
  }
};

// Shampoos
const fetchShampoos = async (search = "") => {
  shampoosSearchQuery.value = search;
  shampoosPage.value = 1;

  try {
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/shampoos?search=${search}&page=${shampoosPage.value}`,
      {
        method: "GET",
        headers: {
          "X-Localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    shampoos.value = [...data.value.data.data];
    shampoosTotalPages.value = data.value.data.total_pages;
  } catch (error) {
    console.error("Error fetching shampoos:", error);
  }
};

const fetchMoreShampoos = async () => {
  if (shampoosPage.value < shampoosTotalPages.value) {
    shampoosPage.value += 1;
    try {
      const { data } = await useFetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/shampoos?search=${shampoosSearchQuery.value}&page=${shampoosPage.value}`,
        {
          method: "GET",
          headers: {
            "X-Localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      ).json();

      shampoos.value.push(...data.value.data.data);
    } catch (error) {
      console.error("Error fetching more shampoos:", error);
    }
  }
};

// Conditionals
const fetchConditionals = async (search = "") => {
  conditionalsSearchQuery.value = search;
  conditionalsPage.value = 1;

  try {
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/conditionals?search=${search}&page=${conditionalsPage.value}`,
      {
        method: "GET",
        headers: {
          "X-Localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    conditionals.value = [...data.value.data.data];
    conditionalsTotalPages.value = data.value.data.total_pages;
  } catch (error) {
    console.error("Error fetching conditionals:", error);
  }
};

const fetchMoreConditionals = async () => {
  if (conditionalsPage.value < conditionalsTotalPages.value) {
    conditionalsPage.value += 1;
    try {
      const { data } = await useFetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/conditionals?search=${conditionalsSearchQuery.value}&page=${conditionalsPage.value}`,
        {
          method: "GET",
          headers: {
            "X-Localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      ).json();

      conditionals.value.push(...data.value.data.data);
    } catch (error) {
      console.error("Error fetching more conditionals:", error);
    }
  }
};

// Oils
const fetchOils = async (search = "") => {
  oilsSearchQuery.value = search;
  oilsPage.value = 1;

  try {
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/oils?search=${search}&page=${oilsPage.value}`,
      {
        method: "GET",
        headers: {
          "X-Localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    oils.value = [...data.value.data.data];
    oilsTotalPages.value = data.value.data.total_pages;
  } catch (error) {
    console.error("Error fetching oils:", error);
  }
};

const fetchMoreOils = async () => {
  if (oilsPage.value < oilsTotalPages.value) {
    oilsPage.value += 1;
    try {
      const { data } = await useFetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/oils?search=${oilsSearchQuery.value}&page=${oilsPage.value}`,
        {
          method: "GET",
          headers: {
            "X-Localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      ).json();

      oils.value.push(...data.value.data.data);
    } catch (error) {
      console.error("Error fetching more oils:", error);
    }
  }
};

// Creams
const fetchCreams = async (search = "") => {
  creamsSearchQuery.value = search;
  creamsPage.value = 1;

  try {
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/creams?search=${search}&page=${creamsPage.value}`,
      {
        method: "GET",
        headers: {
          "X-Localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    creams.value = [...data.value.data.data];
    creamsTotalPages.value = data.value.data.total_pages;
  } catch (error) {
    console.error("Error fetching creams:", error);
  }
};

const fetchMoreCreams = async () => {
  if (creamsPage.value < creamsTotalPages.value) {
    creamsPage.value += 1;
    try {
      const { data } = await useFetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/creams?search=${creamsSearchQuery.value}&page=${creamsPage.value}`,
        {
          method: "GET",
          headers: {
            "X-Localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      ).json();

      creams.value.push(...data.value.data.data);
    } catch (error) {
      console.error("Error fetching more creams:", error);
    }
  }
};

// Initial fetch
const fetchOptions = async () => {
  loading.value = true;
  try {
    await Promise.all([
      fetchCategories(),
      fetchCapacities(),
      fetchShampoos(),
      fetchConditionals(),
      fetchOils(),
      fetchCreams(),
    ]);
    loading.value = false;
  } catch (error) {
    loading.value = false;
    Swal.fire({
      text: error.message || "Failed to load options",
      icon: "error",
      confirmButtonText: "OK",
    });
  }
};

const onSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;

    try {
      const payload = new FormData();
      languages.forEach((lang) => {
        payload.append("name[]", formData.value.names[lang.code]);
      });
      languages.forEach((lang) => {
        payload.append("tip[]", formData.value.tips[lang.code]);
      });
      payload.append("washes_count", formData.value.washes_count);
      payload.append("category_id", formData.value.category_id);
      payload.append("capacity_id", formData.value.capacity_id);
      payload.append("shampoo_id", formData.value.shampoo_id);
      payload.append("conditional_id", formData.value.conditional_id);
      payload.append("_method", "PUT");

      if (formData.value.oil_id) {
        payload.append("oil_id", formData.value.oil_id);
      } else {
        payload.append("oil_id", "");
      }

      if (formData.value.cream_id) {
        payload.append("cream_id", formData.value.cream_id);
      } else {
        payload.append("cream_id", "");
      }

      if (formData.value.image[0]?.raw) {
        payload.append("image", formData.value.image[0].raw);
      }

      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/hairtypes/${route.params.id}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
          body: payload,
        },
      );

      const data = await response.json();
      loading.value = false;

      if (response.ok && data?.status) {
        Swal.fire({
          text: "Hair type updated successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        router.push({ name: "apps-hairtypes-all" });
      } else {
        throw new Error(data.message || "Failed to update hair type.");
      }
    } catch (error) {
      loading.value = false;
      Swal.fire({
        text: error.message || "Something went wrong!",
        icon: "error",
        confirmButtonText: "Retry",
      });
    }
  });
};

const handlePreview = (uploadFile) => {
  dialogImageUrl.value = uploadFile.url;
  dialogVisible.value = true;
};

const fetchHairTypeData = async () => {
  loading.value = true;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/hairtypes/${route.params.id}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();

    if (response.ok) {
      const hairTypeData = data.data;
      formData.value = {
        name: hairTypeData.name,
        washes_count: hairTypeData.washes_count,
        image: [],
        existing_image: hairTypeData.image,
        category_id: hairTypeData.category?.id || "",
        capacity_id: hairTypeData.capacity?.id || "",
        shampoo_id: hairTypeData.shampoo?.id || "",
        conditional_id: hairTypeData.conditional?.id || "",
        oil_id: hairTypeData.oil?.id || null,
        cream_id: hairTypeData.cream?.id || null,
      };

      // Fetch initial data for selects
      await Promise.all([
        fetchCategories(hairTypeData.category?.name),
        fetchCapacities(hairTypeData.capacity?.name),
        fetchShampoos(hairTypeData.shampoo?.name),
        fetchConditionals(hairTypeData.conditional?.name),
        hairTypeData.oil ? fetchOils(hairTypeData.oil.name) : Promise.resolve(),
        hairTypeData.cream
          ? fetchCreams(hairTypeData.cream.name)
          : Promise.resolve(),
      ]);

      loading.value = false;
    } else {
      throw new Error("Failed to fetch hair type data.");
    }
  } catch (error) {
    Swal.fire("Error", error.message, "error");
    loading.value = false;
  }
};

onMounted(() => {
  fetchHairTypeData();
});
</script>
