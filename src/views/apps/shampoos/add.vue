<template>
  <div v-if="!loading">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      @submit.prevent="onSubmit"
    >
      <div class="modal-body py-10">
        <!-- Name and Description in English and Arabic -->
        <div
          class="flex justify-center items-center gap-5 md:flex-row flex-col"
        >
          <div class="w-full">
            <div class="w-full mb-5">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t("name_english")
              }}</label>
              <el-form-item prop="name_en">
                <el-input
                  class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
                  v-model="formData.name_en"
                  autocomplete="off"
                />
              </el-form-item>
            </div>
            <div class="w-full mb-5">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t("description_english")
              }}</label>
              <el-form-item prop="description_en">
                <!-- <el-input
                  type="textarea"
                  :rows="4"
                  class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
                  v-model="formData.description_en"
                  autocomplete="off"
                /> -->
                <div class="flex w-full flex-col">
                  <EditorComponent v-model="formData.description_en" />
                  <small class="block text-gray-500">
                    {{ formData.description_en?.length || 0 }}/200 characters
                  </small>
                </div>
              </el-form-item>
            </div>
          </div>
          <div class="w-full">
            <div class="w-full mb-5">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t("name_arabic")
              }}</label>
              <el-form-item prop="name_ar">
                <el-input
                  class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
                  v-model="formData.name_ar"
                  autocomplete="off"
                  dir="rtl"
                />
              </el-form-item>
            </div>
            <div class="w-full mb-5">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t("description_arabic")
              }}</label>
              <el-form-item prop="description_ar">
                <div class="flex w-full flex-col">
                  <EditorComponent v-model="formData.description_ar" />
                  <small class="block text-gray-500">
                    {{ formData.description_ar?.length || 0 }}/200 characters
                  </small>
                </div>
              </el-form-item>
            </div>
          </div>
        </div>

        <!-- Company Select -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("company")
          }}</label>
          <el-form-item prop="company_id">
            <el-select
              v-model="formData.company_id"
              :placeholder="$t('select_company')"
              size="large"
              class="w-full"
              filterable
              remote
              :remote-method="fetchCompanies"
              @popup-scroll="fetchMoreCompanies"
            >
              <el-option
                v-for="company in companies"
                :key="company.id"
                :label="company.name"
                :value="company.id"
              >
                <div class="flex item-center gap-2">
                  <p>{{ company.name }}</p>
                  <img
                    class="w-12 h-12"
                    :src="company.image"
                    @error="company.image = '/media/clubs/default-club.png'"
                  />
                </div>
              </el-option>
            </el-select>
          </el-form-item>
        </div>

        <!-- Category Type Select -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("select_type")
          }}</label>
          <el-form-item prop="category_type">
            <el-select
              v-model="formData.category_type"
              :placeholder="$t('select_type')"
              size="large"
              class="w-full"
            >
              <el-option
                v-for="type in ['shampoo', 'conditioner']"
                :key="type"
                :label="type"
                :value="type"
              />
            </el-select>
          </el-form-item>
        </div>

        <!-- Hair Types Multi-Select -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("hair_types")
          }}</label>
          <el-form-item prop="hair_type_ids">
            <el-select
              v-model="formData.hair_type_ids"
              :placeholder="$t('select_hair_types')"
              size="large"
              class="w-full"
              multiple
              filterable
              remote
              :remote-method="fetchHairTypes"
              @popup-scroll="fetchMoreHairTypes"
            >
              <el-option
                v-for="hairType in hairTypes"
                :key="hairType.id"
                :label="hairType.name[locale]"
                :value="hairType.id"
                ><div class="flex items-center gap-4">
                  <img
                    :src="hairType.image"
                    class="w-12 h-12"
                    :alt="hairType.name[locale]"
                  />
                  <p>{{ hairType.name[locale] }}</p>
                </div></el-option
              >
            </el-select>
          </el-form-item>
        </div>

        <!-- Image Upload -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("image")
          }}</label>
          <el-form-item prop="image_file">
            <el-upload
              v-model:file-list="formData.image_file"
              class="upload-demo"
              :limit="1"
              :auto-upload="false"
              list-type="picture-card"
              accept="image/*"
              :on-change="handleImageChange"
              :on-preview="handlePreview"
              :on-remove="handleRemove"
            >
              <el-button type="primary">{{ $t("upload") }}</el-button>
              <template v-if="errorVal" #tip>
                <div class="el-upload__tip text-red-500">
                  {{ $t("invalidImageError") }}
                </div>
              </template>
            </el-upload>
          </el-form-item>
        </div>
      </div>

      <button
        class="btn btn-lg btn-primary text-center flex justify-center items-center w-full"
        :data-kt-indicator="loading ? 'on' : null"
        type="submit"
      >
        <span v-if="!loading">{{ $t("add") }}</span>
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
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useFetch } from "@vueuse/core";

const { t, locale } = useI18n();
const formRef = ref(null);
const dialogImageUrl = ref(null);
const dialogVisible = ref(null);
const loading = ref(false);
const router = useRouter();

const formData = ref({
  name_en: "",
  name_ar: "",
  description_en: "",
  description_ar: "",
  company_id: "",
  shampoo_id: "",
  oil_id: "",
  cream_id: "",
  conditioner_id: "",
  hair_type_ids: [],
  image_file: [],
});

const rules = ref({
  name_en: [
    { required: true, message: "English name is required", trigger: "blur" },
    { min: 4, message: "Minimum 3 characters", trigger: "blur" },
    { max: 255, message: "max 255 characters", trigger: "blur" },
  ],
  name_ar: [
    { required: true, message: "Arabic name is required", trigger: "blur" },
    { min: 3, message: "Minimum 3 characters", trigger: "blur" },
    { max: 255, message: "max 255 characters", trigger: "blur" },
  ],
  description_en: [
    {
      required: true,
      message: "English description is required",
      trigger: "blur",
    },
    { min: 10, message: "Minimum 10 characters", trigger: "blur" },
    { max: 255, message: "max 255 characters", trigger: "blur" },
  ],
  description_ar: [
    {
      required: true,
      message: "Arabic description is required",
      trigger: "blur",
    },
    { min: 10, message: "Minimum 10 characters", trigger: "blur" },
    { max: 255, message: "max 255 characters", trigger: "blur" },
  ],
  company_id: [
    { required: true, message: "Company is required", trigger: "change" },
  ],
  hair_type_ids: [
    {
      required: true,
      message: "At least one hair type is required",
      trigger: "change",
    },
  ],
  image_file: [
    { required: true, message: "Image is required", trigger: "change" },
  ],
});

// For companies
const companies = ref([]);
const companiesPage = ref(1);
const companiesTotalPages = ref(1);
const companiesSearchQuery = ref("");

// For products (shampoos, oils, creams, conditioners)
const products = ref([]);
const productsPage = ref(1);
const productsTotalPages = ref(1);
const productsSearchQuery = ref("");

// For hair types
const hairTypes = ref([]);
const hairTypesPage = ref(1);
const hairTypesTotalPages = ref(1);
const hairTypesSearchQuery = ref("");

// Fetch companies with search and pagination
const fetchCompanies = async (search = "") => {
  companiesSearchQuery.value = search;
  companiesPage.value = 1;

  try {
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/companies?search=${search}&page=${companiesPage.value}`,
      {
        method: "GET",
        headers: {
          "X-Localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    companies.value = [...data.value.data.companies];
    companiesTotalPages.value = data.value.data.meta.total_pages;
  } catch (error) {
    console.error("Error fetching companies:", error);
  }
};

// Fetch more companies
const fetchMoreCompanies = async () => {
  if (companiesPage.value < companiesTotalPages.value) {
    companiesPage.value += 1;
    try {
      const { data } = await useFetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/companies?search=${companiesSearchQuery.value}&page=${companiesPage.value}`,
        {
          method: "GET",
          headers: {
            "X-Localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      ).json();

      companies.value.push(...data.value.data.companies);
    } catch (error) {
      console.error("Error fetching more companies:", error);
    }
  }
};

// Fetch hair types with search and pagination
const fetchHairTypes = async (search = "") => {
  hairTypesSearchQuery.value = search;
  hairTypesPage.value = 1;

  try {
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/hair-types?search=${search}&page=${hairTypesPage.value}`,
      {
        method: "GET",
        headers: {
          "X-Localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    hairTypes.value = [...data.value.data["hair_types "]];
    hairTypesTotalPages.value = data.value.data.meta.total_pages;
  } catch (error) {
    console.error("Error fetching hair types:", error);
  }
};

// Fetch more hair types
const fetchMoreHairTypes = async () => {
  if (hairTypesPage.value < hairTypesTotalPages.value) {
    hairTypesPage.value += 1;
    try {
      const { data } = await useFetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/hair-types?search=${hairTypesSearchQuery.value}&page=${hairTypesPage.value}`,
        {
          method: "GET",
          headers: {
            "X-Localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      ).json();

      hairTypes.value.push(...data.value.data["hair_types "]);
    } catch (error) {
      console.error("Error fetching more hair types:", error);
    }
  }
};

const handlePreview = (uploadFile) => {
  dialogImageUrl.value = URL.createObjectURL(uploadFile.raw);
  dialogVisible.value = true;
};

const onSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid || errorVal.value) return;

    loading.value = true;

    try {
      const payload = new FormData();

      // Append text fields
      payload.append("name[en]", formData.value.name_en);
      payload.append("name[ar]", formData.value.name_ar);
      payload.append("description[en]", formData.value.description_en);
      payload.append("description[ar]", formData.value.description_ar);
      payload.append("company_id", formData.value.company_id);
      payload.append("type", formData.value.category_type);

      // Append hair type IDs
      formData.value.hair_type_ids.forEach((id) => {
        payload.append("hair_types[]", id);
      });

      // Append image file if exists
      if (formData.value.image_file[0]?.raw) {
        payload.append("image_file", formData.value.image_file[0].raw);
      }

      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/products`,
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
          text: "Item added successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        router.push({ name: "apps-shampoos-all" });
      } else if (data?.errors) {
        // Flatten and join all error messages
        const errorMessages = Object.entries(data.errors)
          .map(([field, messages]) => messages.join("\n"))
          .join("\n");

        Swal.fire({
          title: "Validation Error",
          text: errorMessages,
          icon: "error",
          confirmButtonText: "OK",
        });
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

// Initial fetch
const fetchInitialData = async () => {
  loading.value = true;
  try {
    await Promise.all([fetchCompanies(), fetchHairTypes()]);
    loading.value = false;
  } catch (error) {
    loading.value = false;
    Swal.fire({
      text: error.message || "Failed to load initial data",
      icon: "error",
      confirmButtonText: "OK",
    });
  }
};

onMounted(() => {
  fetchInitialData();
});

const errorVal = ref(false);

const handleImageChange = (file) => {
  // File size check
  if (file.size / 1024 / 1024 > 2) {
    errorVal.value = true;
    return false;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth;
      const height = img.naturalHeight;
      const aspectRatio = width / height;

      console.log("Image dimensions:", { width, height, aspectRatio });

      // Check if aspect ratio is approximately 1.2 (with small tolerance)
      if (Math.abs(aspectRatio - 1.2) < 0.01) {
        // 0.01 is tolerance for floating point comparison
        errorVal.value = false;
      } else {
        Swal.fire({
          text: "image must be 12:10 Aspect Ratio",
          icon: "error",
          confirmButtonText: "OK",
        });
        errorVal.value = true;
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file.raw);
  return true;
};

const handleRemove = () => {
  errorVal.value = false;
};
</script>
