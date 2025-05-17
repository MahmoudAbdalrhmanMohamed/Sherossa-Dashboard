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
          <div class="w-full" v-for="lang in languages" :key="lang.code">
            <!-- Name -->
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
                <el-input
                  type="textarea"
                  :rows="4"
                  class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
                  v-model="formData.descriptions[lang.code]"
                  autocomplete="off"
                />
              </el-form-item>
            </div>
          </div>
        </div>

        <!-- Status (Single Select) -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("select as it shampp or oil or cream or condtional")
          }}</label>
          <el-form-item prop="categories">
            <el-select
              v-model="formData.categories"
              :placeholder="
                $t('select as it shampp or oil or cream or condtional')
              "
              size="large"
              class="form-control-solid"
              tabindex="9"
              name="select"
            >
              <el-option
                v-for="sport in categories"
                :key="sport.id"
                :label="sport.name"
                :value="sport.id"
              />
            </el-select>
          </el-form-item>
        </div>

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
            >
              <el-button type="primary">{{ $t("upload") }}</el-button>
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
import { ref } from "vue";
import Swal from "sweetalert2";
import { useFetch } from "@vueuse/core";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";

const { locale, t } = useI18n();
const categories = ref([t("shampoo"), t("cream"), t("oil"), t("conditional")]);

const formRef = ref(null);
const dialogImageUrl = ref(null);
const dialogVisible = ref(null);
const loading = ref(false);

const router = useRouter();

const languages = [
  { lang: "arabic", code: "ar" },
  { lang: "english", code: "en" },
];

const formData = ref({
  names: {},
  descriptions: {},
  categories: "",
  image_file: [],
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
  descriptions: Object.fromEntries(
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
  categories: [
    { required: true, message: "categories is required", trigger: "change" },
  ],
  image_file: [
    { required: true, message: "image_file is required", trigger: "change" },
  ],
});

const resetForm = () => {
  formRef.value?.resetFields();
  formData.value = {
    names: {},
    descriptions: {},
    categories: "",
    image_file: [],
  };
};

const onSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;

    try {
      const payload = new FormData();
      // Add names and descriptions
      languages.forEach((lang) => {
        payload.append("name[]", formData.value.names[lang.code]);
      });
      languages.forEach((lang) => {
        payload.append("description[]", formData.value.descriptions[lang.code]);
      });
      payload.append("image_file", formData.value.image_file[0].raw);
      payload.append("categories", formData.value.categories);

      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/shampoos`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();
      loading.value = false;

      if (response.ok && data?.status) {
        Swal.fire({
          text: "shampoos added successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        resetForm();
        router.push({ name: "apps-shampoos-all" });
      } else {
        throw new Error(data.message || "Failed to add shampoos.");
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
</script>
