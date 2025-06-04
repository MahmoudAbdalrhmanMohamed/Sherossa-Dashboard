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
          <img
            v-if="formData.existing_image"
            :src="formData.existing_image"
            alt="Current Image"
            class="mt-2 w-32 h-32 object-cover rounded-lg"
          />
        </div>

        <!-- Name in Arabic and English -->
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
          </div>
        </div>

        <!-- Texture Selection -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("texture")
          }}</label>
          <el-form-item prop="texture">
            <el-select
              v-model="formData.texture"
              :placeholder="$t('select_texture')"
              size="large"
              class="w-full"
            >
              <el-option
                v-for="texture in ['straight', 'wavy', 'curly']"
                :key="texture"
                :label="$t(texture)"
                :value="texture"
              />
            </el-select>
          </el-form-item>
        </div>

        <!-- Pattern Selection -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("pattern")
          }}</label>
          <el-form-item prop="pattern">
            <el-select
              v-model="formData.pattern"
              :placeholder="$t('select_pattern')"
              size="large"
              class="w-full"
            >
              <el-option
                v-for="pattern in ['fine', 'medium', 'coarse']"
                :key="pattern"
                :label="$t(pattern)"
                :value="pattern"
              />
            </el-select>
          </el-form-item>
        </div>

        <!-- Day Interval -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("day_interval")
          }}</label>
          <el-form-item prop="day_interval">
            <el-input-number
              v-model="formData.day_interval"
              :min="1"
              :max="30"
              class="w-full"
            />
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

const { t, locale } = useI18n();
const formRef = ref(null);
const dialogImageUrl = ref(null);
const dialogVisible = ref(null);
const loading = ref(false);
const router = useRouter();
const route = useRoute();

const formData = ref({
  name_en: "",
  name_ar: "",
  image_file: [],
  existing_image: "",
  texture: "",
  pattern: "",
  day_interval: 1,
});

const rules = ref({
  name_en: [
    { required: true, message: "English name is required", trigger: "blur" },
    { min: 4, message: "Minimum 3 characters", trigger: "blur" },
    { max: 255, message: "max 255 characters", trigger: "blur" },
  ],
  name_ar: [
    { required: true, message: "Arabic name is required", trigger: "blur" },
    { min: 4, message: "Minimum 3 characters", trigger: "blur" },
    { max: 255, message: "max 255 characters", trigger: "blur" },
  ],
  texture: [
    { required: true, message: "Texture is required", trigger: "change" },
  ],
  pattern: [
    { required: true, message: "Pattern is required", trigger: "change" },
  ],
  day_interval: [
    { required: true, message: "Day interval is required", trigger: "change" },
  ],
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

      // Check if aspect ratio is approximsately 1.2 (with small tolerance)
      if (Math.abs(aspectRatio - 1.3) < 0.01) {
        // 0.01 is tolerance for floating point comparison
        errorVal.value = false;
      } else {
        Swal.fire({
          text: "image must be 13:10 Aspect Ratio",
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
  dialogImageUrl.value = URL.createObjectURL(uploadFile.raw);
  dialogVisible.value = true;
};

const fetchHairTypeData = async () => {
  loading.value = true;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/hair-types/${route.params.id}`,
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
        name_en: hairTypeData.name["en"],
        name_ar: hairTypeData.name["ar"],
        image_file: [
          { url: hairTypeData.image, name: hairTypeData.name[locale] },
        ],
        // existing_image: hairTypeData.image,
        texture: hairTypeData.texture,
        pattern: hairTypeData.pattern,
        day_interval: hairTypeData.day_interval,
      };
      loading.value = false;
    } else {
      throw new Error("Failed to fetch hair type data.");
    }
  } catch (error) {
    Swal.fire("Error", error.message, "error");
    loading.value = false;
  }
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
      payload.append("texture", formData.value.texture);
      payload.append("pattern", formData.value.pattern);
      payload.append("day_interval", formData.value.day_interval);
      payload.append("_method", "PUT");

      // Append image file if exists
      if (formData.value.image_file[0]?.raw) {
        payload.append("image_file", formData.value.image_file[0].raw);
      }

      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/hair-types/${route.params.id}?_method=PUT`,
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

onMounted(() => {
  fetchHairTypeData();
});
</script>
