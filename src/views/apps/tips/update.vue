<template>
  <div v-if="!loading">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      @submit.prevent="onSubmit"
    >
      <div class="modal-body">
        <div
          class="w-full border p-4 rounded-lg my-4"
          v-for="lang in languages"
          :key="lang.code"
        >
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
              $t(`description.${lang.code}`)
            }}</label>
            <el-form-item :prop="`descriptions.${lang.code}`">
              <div class="flex w-full flex-col">
                <EditorComponent v-model="formData.descriptions[lang.code]" />
                <small class="block text-gray-500">
                  {{ formData.descriptions[lang.code]?.length || 0 }}/200
                  characters
                </small>
              </div>
            </el-form-item>
          </div>
          <div class="w-full mb-5">
            <label class="form-label fs-6 fw-bold text-gray-900">{{
              $t(`short_descriptions.${lang.code}`)
            }}</label>
            <el-form-item :prop="`short_descriptions.${lang.code}`">
              <div class="flex w-full flex-col">
                <EditorComponent
                  v-model="formData.short_descriptions[lang.code]"
                />
                <small class="block text-gray-500">
                  {{ formData.short_descriptions[lang.code]?.length || 0 }}/200
                  characters
                </small>
              </div>
            </el-form-item>
          </div>
        </div>

        <!-- <el-form-item :prop="`link`">
          <el-input
            class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
            v-model="formData.link"
            autocomplete="off"
          />
        </el-form-item> -->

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
  names: {},
  descriptions: {},
  short_descriptions: {},
  image_file: [],
});

const rules = ref({
  names: Object.fromEntries(
    languages.map(({ code }) => [
      code,
      {
        required: true,
        message: `${code} Name is required and from 4 characters to 255 characters`,
        min: 4,
        max: 255,
        trigger: "blur",
      },
    ]),
  ),
  descriptions: Object.fromEntries(
    languages.map(({ code }) => [
      code,
      {
        required: true,
        message: `${code} Description is required and from 4 characters to 255 characters`,
        min: 4,
        max: 255,
        trigger: "blur",
      },
    ]),
  ),
  short_descriptions: Object.fromEntries(
    languages.map(({ code }) => [
      code,
      {
        required: true,
        message: `${code} short descriptions is required and from 4 characters to 255 characters`,
        min: 4,
        max: 255,
        trigger: "blur",
      },
    ]),
  ),

  image_file: [
    { required: true, message: "image_file is required", trigger: "change" },
  ],
});

const resetForm = () => {
  formRef.value?.resetFields();
  formData.value = {
    names: {},
    descriptions: {},
    short_descriptions: {},
    image_file: [],
  };
};

const onSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid || errorVal.value) return;

    loading.value = true;

    try {
      const payload = new FormData();
      // Add names and descriptions
      languages.forEach((lang) => {
        payload.append(`title[${lang.code}]`, formData.value.names[lang.code]);
        payload.append(
          `description[${lang.code}]`,
          formData.value.descriptions[lang.code],
        );
        payload.append(
          `short_description[${lang.code}]`,
          formData.value.short_descriptions[lang.code],
        );
      });

      if (formData.value.image_file[0]?.raw) {
        payload.append("image_file", formData.value.image_file[0].raw);
      }

      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/tips/${route.params.id}?_method=PUT`,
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
          text: "Tip updated successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        resetForm();
        router.push({ name: "apps-tips-all" });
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
      const aspectRatio = width / (height * 2);

      console.log("Image dimensions:", { width, height, aspectRatio });

      // Check if aspect ratio is approximately 1.2 (with small tolerance)
      if (Math.abs(aspectRatio - 1) < 0.01) {
        // 0.01 is tolerance for floating point comparison
        errorVal.value = false;
      } else {
        Swal.fire({
          text: "image must be 2:1 Aspect Ratio",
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

const fetchTipData = async () => {
  loading.value = true;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/tips/${route.params.id}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();

    if (response.ok) {
      const tipData = data.data;

      // Initialize names and descriptions for each language
      languages.forEach((lang) => {
        formData.value.names[lang.code] = tipData[`title`][lang.code] || "";
        formData.value.descriptions[lang.code] =
          tipData[`description`][lang.code] || "";
        formData.value.short_descriptions[lang.code] =
          tipData[`short_description`][lang.code] || "";
      });

      // Set existing image if available
      if (tipData.image) {
        formData.value.image_file = [
          {
            url: tipData.image,
            name: "existing_image",
          },
        ];
      }
      loading.value = false;
    } else {
      throw new Error("Failed to fetch tip data.");
    }
  } catch (error) {
    Swal.fire("Error", error.message, "error");
    loading.value = false;
  }
};

// Fetch tip data when component mounts
fetchTipData();
</script>
