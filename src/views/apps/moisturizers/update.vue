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
              :loading="companiesLoading"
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
                v-for="type in ['oil', 'cream']"
                :key="type"
                :label="type"
                :value="type"
              />
            </el-select>
          </el-form-item>
        </div>

        <!-- Products Section with Add/Remove functionality -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("products")
          }}</label>
          <div
            v-for="(product, index) in formData.products"
            :key="index"
            class="mb-6 p-4 border rounded-lg"
          >
            <div class="flex justify-between items-center mb-4">
              <h4 class="text-lg font-semibold">Product {{ index + 1 }}</h4>
              <el-button
                type="danger"
                circle
                @click="removeProduct(index)"
                :disabled="formData.products.length <= 1"
              >
                <i class="fas fa-times"></i>
              </el-button>
            </div>

            <!-- Product Select -->
            <div class="mb-4">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t("select_product")
              }}</label>
              <el-form-item
                :prop="`products.${index}.product_id`"
                :rules="{
                  required: true,
                  message: 'Product is required',
                  trigger: 'change',
                }"
              >
                <el-select
                  v-model="product.product_id"
                  :placeholder="$t('select_product')"
                  size="large"
                  class="w-full"
                  filterable
                  remote
                  :remote-method="(query) => fetchProducts(query, index)"
                  @popup-scroll="() => fetchMoreProducts(index)"
                  @change="(val) => handleProductChange(val, index)"
                  clearable
                  :loading="ProductsLoading"
                >
                  <el-option
                    v-for="prod in productOptions[index]"
                    :key="prod.id"
                    :label="prod.name"
                    :value="prod.id"
                  />
                </el-select>
              </el-form-item>
            </div>

            <!-- Hair Types Select (shown when product is selected) -->
            <div v-if="product.product_id" class="mb-4">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t("hair_types")
              }}</label>
              <el-form-item
                :prop="`products.${index}.hair_type_ids`"
                :rules="{
                  required: true,
                  message: 'At least one hair type is required',
                  trigger: 'change',
                }"
              >
                <el-select
                  v-model="product.hair_type_ids"
                  :placeholder="$t('select_hair_types')"
                  size="large"
                  class="w-full"
                  multiple
                  filterable
                  remote
                  :remote-method="(query) => fetchHairTypes(query, index)"
                  @popup-scroll="() => fetchMoreHairTypes(index)"
                  :loading="hariLoadig"
                >
                  <el-option
                    v-for="hairType in hairTypeOptions[index]"
                    :key="hairType.id"
                    :label="hairType.name[locale]"
                    :value="hairType.id"
                  >
                    <div class="flex items-center gap-4">
                      <img
                        :src="hairType.image"
                        class="w-12 h-12"
                        :alt="hairType.name[locale]"
                      />
                      <p>{{ hairType.name[locale] }}</p>
                    </div>
                  </el-option>
                </el-select>
              </el-form-item>
            </div>
          </div>

          <el-button type="primary" @click="addProduct" class="mt-2">
            <i class="fas fa-plus mr-2 text-white"></i> Add Another Product
          </el-button>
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
              <template #file="{ file }">
                <div class="el-upload-list__item-thumbnail">
                  <img :src="file.url" class="el-upload-list__item-thumbnail" />
                </div>
                <span class="el-upload-list__item-actions">
                  <span
                    class="el-upload-list__item-preview"
                    @click="handlePreview(file)"
                  >
                    <el-icon><zoom-in /></el-icon>
                  </span>
                  <span
                    class="el-upload-list__item-delete"
                    @click="handleRemove(file)"
                  >
                    <el-icon><Delete /></el-icon>
                  </span>
                </span>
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
import { ref, onMounted } from "vue";
import Swal from "sweetalert2";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useFetch } from "@vueuse/core";
import { Delete, ZoomIn } from "@element-plus/icons-vue";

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
  description_en: "",
  description_ar: "",
  company_id: "",
  category_type: "",
  products: [
    {
      product_id: "",
      hair_type_ids: [],
    },
  ],
  image_file: [],
});

// Store options separately for each product
const productOptions = ref([[]]);
const hairTypeOptions = ref([[]]);

// Store pagination data for each product
const productsPages = ref([1]);
const productsTotalPages = ref([1]);
const productsSearchQueries = ref([""]);

// Store pagination data for hair types of each product
const hairTypesPages = ref([1]);
const hairTypesTotalPages = ref([1]);
const hairTypesSearchQueries = ref([""]);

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
  category_type: [
    { required: true, message: "Type is required", trigger: "change" },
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
const companiesLoading = ref(false);

// Add a new product section
const addProduct = () => {
  formData.value.products.push({
    product_id: "",
    hair_type_ids: [],
  });
  // Initialize options and pagination for the new product
  productOptions.value.push([]);
  hairTypeOptions.value.push([]);
  productsPages.value.push(1);
  productsTotalPages.value.push(1);
  productsSearchQueries.value.push("");
  hairTypesPages.value.push(1);
  hairTypesTotalPages.value.push(1);
  hairTypesSearchQueries.value.push("");
};

// Remove a product section
const removeProduct = (index) => {
  if (formData.value.products.length > 1) {
    formData.value.products.splice(index, 1);
    productOptions.value.splice(index, 1);
    hairTypeOptions.value.splice(index, 1);
    productsPages.value.splice(index, 1);
    productsTotalPages.value.splice(index, 1);
    productsSearchQueries.value.splice(index, 1);
    hairTypesPages.value.splice(index, 1);
    hairTypesTotalPages.value.splice(index, 1);
    hairTypesSearchQueries.value.splice(index, 1);
  }
};

// Fetch companies with search and pagination
const fetchCompanies = async (search = "") => {
  companiesSearchQuery.value = search;
  companiesPage.value = 1;

  try {
    companiesLoading.value = true;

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
    companiesLoading.value = false;
  } catch (error) {
    companiesLoading.value = false;
    console.error("Error fetching companies:", error);
  }
};

const ProductsLoading = ref(false);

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

// Fetch products for a specific index
const fetchProducts = async (search = "", index = 0) => {
  productsSearchQueries.value[index] = search;
  productsPages.value[index] = 1;

  try {
    ProductsLoading.value = true;
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/products?search=${search}&page=${productsPages.value[index]}&type=shampoo`,
      {
        method: "GET",
        headers: {
          "X-Localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    productOptions.value[index] = [
      ...data.value.data.products.filter((item) => item.type === "shampoo"),
    ];
    productsTotalPages.value[index] = data.value.data.meta.total_pages;
    ProductsLoading.value = false;
  } catch (error) {
    ProductsLoading.value = false;
    console.error(`Error fetching products for index ${index}:`, error);
  }
};

// Fetch more products for a specific index
const fetchMoreProducts = async (index = 0) => {
  if (productsPages.value[index] < productsTotalPages.value[index]) {
    productsPages.value[index] += 1;
    try {
      const { data } = await useFetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/products?search=${productsSearchQueries.value[index]}&page=${productsPages.value[index]}&type=shampoo`,
        {
          method: "GET",
          headers: {
            "X-Localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      ).json();

      productOptions.value[index].push(
        ...data.value.data.products.filter((item) => item.type === "shampoo"),
      );
      ProductsLoading.value = false;
    } catch (error) {
      ProductsLoading.value = false;
      console.error(`Error fetching more products for index ${index}:`, error);
    }
  }
};

// Handle product change - fetch hair types for the selected product
const handleProductChange = async (productId, index) => {
  if (productId) {
    formData.value.products[index].hair_type_ids = []; // Reset hair types
    await fetchHairTypes("", index, productId);
  } else {
    hairTypeOptions.value[index] = [];
  }
};
const hariLoadig = ref(false);
// Fetch hair types for a specific product index
const fetchHairTypes = async (search = "", index = 0, productId = null) => {
  const productIdToUse = productId || formData.value.products[index].product_id;
  if (!productIdToUse) return;

  hairTypesSearchQueries.value[index] = search;
  hairTypesPages.value[index] = 1;

  try {
    hariLoadig.value = true;
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/hair-types?search=${search}&page=${hairTypesPages.value[index]}&shampoo=${productIdToUse}`,
      {
        method: "GET",
        headers: {
          "X-Localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    hairTypeOptions.value[index] = [...data.value.data["hair_types "]];
    hairTypesTotalPages.value[index] = data.value.data.meta.total_pages;
    hariLoadig.value = false;
  } catch (error) {
    hariLoadig.value = false;
    console.error(`Error fetching hair types for index ${index}:`, error);
  }
};

// Fetch more hair types for a specific index
const fetchMoreHairTypes = async (index = 0) => {
  if (hairTypesPages.value[index] < hairTypesTotalPages.value[index]) {
    hairTypesPages.value[index] += 1;
    try {
      const { data } = await useFetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/hair-types?search=${hairTypesSearchQueries.value[index]}&page=${hairTypesPages.value[index]}&shampoo=${formData.value.products[index].product_id}`,
        {
          method: "GET",
          headers: {
            "X-Localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      ).json();

      hairTypeOptions.value[index].push(...data.value.data["hair_types "]);
    } catch (error) {
      console.error(
        `Error fetching more hair types for index ${index}:`,
        error,
      );
    }
  }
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

const handlePreview = (file) => {
  if (file.raw) {
    dialogImageUrl.value = URL.createObjectURL(file.raw);
  } else {
    dialogImageUrl.value = file.url;
  }
  dialogVisible.value = true;
};

const handleRemove = () => {
  formData.value.image_file = [];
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

      // Append products and their hair types
      formData.value.products.forEach((product, index) => {
        payload.append(`products[]`, product.product_id);
        product.hair_type_ids.forEach((hairTypeId, hairIndex) => {
          payload.append(`hair_types[${index}][]`, hairTypeId);
        });
      });

      // Append image file if exists
      if (formData.value.image_file[0]?.raw) {
        payload.append("image_file", formData.value.image_file[0].raw);
      }

      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/moisturizers/${route.params.id}?_method=PUT`,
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
          text: "Item updated successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        router.push({ name: "apps-moisturizers-all" });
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

// Fetch product data
const fetchProductData = async () => {
  loading.value = true;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/moisturizers/${route.params.id}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          "X-Localization": locale.value,
        },
      },
    );
    const data = await response.json();

    if (response.ok) {
      const productData = data.data;

      // Set basic fields
      formData.value = {
        name_en: productData.name["en"] || "",
        name_ar: productData.name["ar"] || "",
        description_en: productData.description["en"] || "",
        description_ar: productData.description["ar"] || "",
        company_id: productData.company.id || "",
        category_type: productData.type || "",
        image_file: productData.image
          ? [{ url: productData.image, name: productData.name["en"] }]
          : [],
      };

      // Initialize products array based on the API response
      if (productData.products && productData.products.length > 0) {
        formData.value.products = productData.products.map((product) => ({
          product_id: product.id,
          hair_type_ids: product.hair_types?.map((ht) => ht.id) || [],
        }));

        // Initialize options arrays for each product
        productOptions.value = formData.value.products.map(() => []);
        hairTypeOptions.value = formData.value.products.map(() => []);

        // Initialize pagination arrays
        productsPages.value = formData.value.products.map(() => 1);
        productsTotalPages.value = formData.value.products.map(() => 1);
        productsSearchQueries.value = formData.value.products.map(() => "");
        hairTypesPages.value = formData.value.products.map(() => 1);
        hairTypesTotalPages.value = formData.value.products.map(() => 1);
        hairTypesSearchQueries.value = formData.value.products.map(() => "");

        // Fetch product and hair type options for each product
        await Promise.all(
          formData.value.products.map(async (product, index) => {
            // Fetch product options
            await fetchProducts("", index);

            // If product has ID, fetch its hair types
            if (product.product_id) {
              await fetchHairTypes("", index, product.product_id);
            }
          }),
        );
      } else {
        formData.value.products = [
          {
            product_id: "",
            hair_type_ids: [],
          },
        ];
      }

      // Fetch companies
      await fetchCompanies();

      loading.value = false;
    } else {
      throw new Error(data.message || "Failed to load product data");
    }
  } catch (error) {
    loading.value = false;
    Swal.fire({
      text: error.message || "Failed to load product data",
      icon: "error",
      confirmButtonText: "OK",
    });
  }
};

onMounted(() => {
  fetchProductData();
});
</script>

<style scoped>
.loader {
  display: inline-block;
  width: 50px;
  height: 50px;
  border: 5px solid #f3f3f3;
  border-radius: 50%;
  border-top: 5px solid #3498db;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
