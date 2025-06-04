<template>
  <div v-if="!loading">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      @submit.prevent="onSubmit"
    >
      <div class="modal-body py-10">
        <div
          class="mb-10 flex flex-col items-center justify-center md:flex-row gap-4"
        >
          <div class="w-full">
            <!-- Name -->
            <div class="w-full mb-5">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t(`name`)
              }}</label>
              <el-form-item :prop="`name`">
                <el-input
                  class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
                  v-model="formData.name"
                  autocomplete="off"
                />
              </el-form-item>
            </div>
            <!-- <div class="w-full mb-5">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t(`description.${lang.code}`)
              }}</label>
              <el-form-item :prop="`descriptions.${lang.code}`">
                <el-input
                  type="textarea"
                  :rows="4"
                  class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
                  v-model="formData.descriptions[lang.code]"
                  autocomplete="off"
                />
              </el-form-item>
            </div> -->
          </div>
        </div>

        <!-- Status (Single Select) -->
        <!-- <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("select as it shampoo or oil or cream or conditioner")
          }}</label>
          <el-form-item prop="categories">
            <el-select
              v-model="formData.categories"
              :placeholder="
                $t('select as it shampoo or oil or cream or conditioner')
              "
              size="large"
              class="form-control-solid"
              tabindex="9"
              name="select"
            >
              <el-option
                v-for="sport in categories"
                :key="sport"
                :label="sport"
                :value="sport"
              />
            </el-select>
          </el-form-item>
        </div> -->

        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("image_file")
          }}</label>
          <el-form-item prop="image_file">
            <el-upload
              v-model:file-list="formData.image_file"
              class="upload-demo"
              :limit="1"
              :auto-upload="false"
              list-type="picture-card"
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
import { ref } from "vue";
import Swal from "sweetalert2";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";

const { locale, t } = useI18n();
const categories = ref([t("shampoo"), t("cream"), t("oil"), t("conditional")]);

const formRef = ref(null);
const dialogImageUrl = ref(null);
const dialogVisible = ref(null);
const loading = ref(false);

const router = useRouter();
const route = useRoute();

const languages = [
  { lang: "arabic", code: "ar" },
  { lang: "english", code: "en" },
];

const formData = ref({
  name: "",
  image_file: [],
});

const rules = ref({
  image_file: [
    { required: true, message: "image_file is required", trigger: "change" },
  ],
  name: [
    {
      required: true,
      message: "name is required and from 4 characters to 255 characters",
      trigger: "change",
      min: 4,
      max: 255,
    },
  ],
});

const resetForm = () => {
  formRef.value?.resetFields();
  formData.value = {
    name: "",
    image_file: [],
  };
};

const onSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid || errorVal.value) return;

    loading.value = true;

    try {
      const payload = new FormData();

      payload.append("name", formData.value.name);

      // Only append image if a new one was uploaded
      if (formData.value.image_file[0]?.raw) {
        payload.append("image_file", formData.value.image_file[0].raw);
      }

      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/companies/${route.params.id}?_method=PUT`,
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
          text: "companies updated successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        router.push({ name: "apps-campanies-all" });
      } else {
        throw new Error(data.message || "Failed to update companies.");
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

const fetchShampooData = async () => {
  loading.value = true;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/companies/${route.params.id}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();

    if (response.ok) {
      const shampooData = data.data;
      formData.value.name = shampooData.name;
      // Set existing image if available
      if (shampooData.image) {
        formData.value.image_file = [
          {
            url: shampooData.image,
            name: "existing_image",
          },
        ];
      }

      loading.value = false;
    } else {
      throw new Error("Failed to fetch companies data.");
    }
  } catch (error) {
    Swal.fire("Error", error.message, "error");
    loading.value = false;
  }
};

// Fetch shampoo data when component mounts
fetchShampooData();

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
      if (Math.abs(aspectRatio - 1) < 0.01) {
        // 0.01 is tolerance for floating point comparison
        errorVal.value = false;
      } else {
        Swal.fire({
          text: "image must be 1:1 Aspect Ratio",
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

const handlePreview = (uploadFile) => {
  dialogImageUrl.value = uploadFile.url;
  dialogVisible.value = true;
};
</script>
