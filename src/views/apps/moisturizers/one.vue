<template>
  <div class="product-layout">
    <div v-if="product" class="product-container">
      <!-- Main Product Card -->
      <div class="card">
        <div class="card-body">
          <!-- Product Summary -->
          <div class="product-summary">
            <div class="product-avatar">
              <img
                v-if="product.image"
                :src="product.image"
                alt="Product image"
                class="product-image"
                @error="product.image = '/media/clubs/default-club.png'"
              />
              <div v-else class="no-image">
                <span>No Image</span>
              </div>
            </div>

            <h2 class="product-name">
              {{ product.name[locale] }}
            </h2>

            <div class="product-type">
              {{ $t(product.type) }}
            </div>
          </div>

          <!-- Details Section -->
          <div class="section-toggle" @click="toggleDetails">
            <span>{{ $t("details") }}</span>
            <span class="toggle-icon" :class="{ rotated: isDetailsOpen }"
              >▼</span
            >
          </div>

          <div class="section-content" :class="{ open: isDetailsOpen }">
            <div class="section-content-inner">
              <!-- ID -->
              <div class="detail-item">
                <div class="detail-label">{{ $t("id") }}</div>
                <div class="detail-value">ID-{{ product.id }}</div>
              </div>

              <!-- Company -->
              <div class="detail-item">
                <div class="detail-label">{{ $t("company") }}</div>
                <div class="company-info">
                  <img
                    v-if="product.company?.image"
                    :src="product.company.image"
                    class="company-logo"
                    @error="
                      product.company.image = '/media/clubs/default-club.png'
                    "
                  />
                  <span class="detail-value">{{
                    product.company?.name || "N/A"
                  }}</span>
                </div>
              </div>

              <!-- Products -->
              <div class="detail-item">
                <div class="detail-label">{{ $t("products") }}</div>
                <div class="products-grid">
                  <div
                    v-for="productItem in product.products"
                    :key="productItem.id"
                    class="product-card"
                  >
                    <div class="flex gap-4 items-center flex-wrap">
                      <img
                        v-if="productItem.image"
                        :src="productItem.image"
                        @error="
                          productItem.image = '/media/clubs/default-club.png'
                        "
                        class="w-12 h-12"
                        :alt="productItem.name"
                      />
                      <div v-else class="hair-type-placeholder">
                        <span class="hair-type-initial">{{
                          productItem.name.charAt(0).toUpperCase()
                        }}</span>
                      </div>
                      <h4 class="product-card-name">{{ productItem.name }}</h4>
                    </div>

                    <div class="hair-types-section mt-4">
                      <span class="hair-types-label"
                        >{{ $t("hair_types") }}:</span
                      >
                      <div class="hair-types-list">
                        <div
                          v-for="hairType in productItem.hair_types"
                          :key="hairType.id"
                          class="hair-type-item"
                        >
                          <img
                            v-if="hairType.image"
                            :src="hairType.image"
                            @error="
                              hairType.image = '/media/clubs/default-club.png'
                            "
                            class="hair-type-image"
                            :alt="hairType.name"
                          />
                          <div v-else class="hair-type-placeholder">
                            <span class="hair-type-initial">{{
                              hairType.name.charAt(0).toUpperCase()
                            }}</span>
                          </div>
                          <span class="hair-type-name">{{
                            hairType.name
                          }}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div v-if="product.products.length === 0" class="no-products">
                    {{ $t("no_products") }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Description Card -->
      <div class="card">
        <div class="card-body">
          <div class="section-toggle" @click="toggleDescription">
            <span>{{ $t("description") }}</span>
            <span class="toggle-icon" :class="{ rotated: isDescriptionOpen }"
              >▼</span
            >
          </div>

          <div class="section-content" :class="{ open: isDescriptionOpen }">
            <div class="section-content-inner">
              <div
                v-html="product.description[locale]"
                class="description-text"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-else class="loading-container">
      <div class="loader"></div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { useFetch } from "@vueuse/core";

const { locale } = useI18n();
const route = useRoute();

// Reactive state
const isDetailsOpen = ref(true);
const isDescriptionOpen = ref(true);
const product = ref(null);
const loading = ref(false);

// Toggle functions
const toggleDetails = () => {
  isDetailsOpen.value = !isDetailsOpen.value;
};

const toggleDescription = () => {
  isDescriptionOpen.value = !isDescriptionOpen.value;
};

// Fetch product data
const fetchProduct = async () => {
  loading.value = true;
  try {
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/moisturizers/${route.params.id}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    if (data.value?.status) {
      product.value = data.value.data;
    } else {
      throw new Error(data.value?.message || "Failed to fetch product");
    }
  } catch (error) {
    console.error("Error fetching product:", error);
  } finally {
    loading.value = false;
  }
};

// Initialize
fetchProduct();
</script>

<style scoped>
.product-layout {
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: 0 auto;
  padding: 20px;
}

.product-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.product-summary {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 30px;
}

.product-avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  margin-bottom: 20px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
  border: 3px solid #e9ecef;
}

[data-bs-theme="dark"] .product-avatar {
  background: #4a5568;
  border-color: #718096;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.no-image {
  color: #6c757d;
  font-size: 14px;
  text-align: center;
}

[data-bs-theme="dark"] .no-image {
  color: #a0aec0;
}

.product-name {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 10px;
  text-align: center;
  word-break: break-all;
  color: #2d3748;
}

[data-bs-theme="dark"] .product-name {
  color: #e2e8f0;
}

.product-type {
  background: #e3f2fd;
  color: #1976d2;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  border: 1px solid #bbdefb;
}

[data-bs-theme="dark"] .product-type {
  background: #1e3a8a;
  color: #93c5fd;
  border-color: #3b82f6;
}

.section-toggle {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 0;
  cursor: pointer;
  border-bottom: 1px solid #e9ecef;
  font-size: 18px;
  font-weight: bold;
  color: #2d3748;
  user-select: none;
}

[data-bs-theme="dark"] .section-toggle {
  border-color: #4a5568;
  color: #e2e8f0;
}

.section-toggle:hover {
  color: #1976d2;
}

[data-bs-theme="dark"] .section-toggle:hover {
  color: #93c5fd;
}

.toggle-icon {
  transition: transform 0.3s ease;
  font-size: 14px;
}

.toggle-icon.rotated {
  transform: rotate(180deg);
}

.section-content {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease;
}

.section-content.open {
  max-height: 2000px;
}

.section-content-inner {
  padding: 20px 0;
}

.detail-item {
  margin-bottom: 20px;
}

.detail-label {
  font-weight: bold;
  margin-bottom: 8px;
  color: #2d3748;
}

[data-bs-theme="dark"] .detail-label {
  color: #e2e8f0;
}

.detail-value {
  color: #6c757d;
  font-size: 18px;
}

[data-bs-theme="dark"] .detail-value {
  color: #a0aec0;
}

.company-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
}

.company-logo {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.products-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 12px;
}

.product-card {
  /* background: #f8f9fa; */
  border: 1px solid #e9ecef;
  border-radius: 12px;
  padding: 20px;
  transition: all 0.3s ease;
}

[data-bs-theme="dark"] .product-card {
  /* background: #374151; */
  border-color: #6b7280;
}

.product-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

[data-bs-theme="dark"] .product-card:hover {
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
}

.product-card-name {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #2d3748;
}

[data-bs-theme="dark"] .product-card-name {
  color: #e2e8f0;
}

.hair-types-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hair-types-label {
  font-size: 14px;
  font-weight: 500;
  color: #6c757d;
}

[data-bs-theme="dark"] .hair-types-label {
  color: #a0aec0;
}

.hair-types-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.hair-type-item {
  display: flex;
  align-items: center;
  gap: 8px;
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 25px;
  padding: 8px 16px;
  transition: all 0.2s ease;
}

[data-bs-theme="dark"] .hair-type-item {
  background: #4a5568;
  border-color: #718096;
}

.hair-type-item:hover {
  transform: scale(1.05);
  background: #e3f2fd;
  border-color: #1976d2;
}

[data-bs-theme="dark"] .hair-type-item:hover {
  background: #1e3a8a;
  border-color: #3b82f6;
}

.hair-type-image {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e9ecef;
}

[data-bs-theme="dark"] .hair-type-image {
  border-color: #718096;
}

.hair-type-placeholder {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6, #1e40af);
  display: flex;
  align-items: center;
  justify-content: center;
}

[data-bs-theme="dark"] .hair-type-placeholder {
  background: linear-gradient(135deg, #60a5fa, #3b82f6);
}

.hair-type-initial {
  color: white;
  font-size: 12px;
  font-weight: bold;
}

.hair-type-name {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

[data-bs-theme="dark"] .hair-type-name {
  color: #d1d5db;
}

.no-products {
  color: #6c757d;
  text-align: center;
  padding: 32px;
  font-style: italic;
}

[data-bs-theme="dark"] .no-products {
  color: #a0aec0;
}

.description-text {
  color: #6c757d;
  line-height: 1.6;
}

[data-bs-theme="dark"] .description-text {
  color: #a0aec0;
}

.description-text :deep(p) {
  margin-bottom: 12px;
}

.description-text :deep(strong) {
  font-weight: 600;
  color: #2d3748;
}

[data-bs-theme="dark"] .description-text :deep(strong) {
  color: #e2e8f0;
}

.loading-container {
  width: 100%;
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loader {
  width: 48px;
  height: 48px;
  border: 4px solid #e9ecef;
  border-top: 4px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

[data-bs-theme="dark"] .loader {
  border: 4px solid #4a5568;
  border-top: 4px solid #60a5fa;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* Responsive Design */
@media (max-width: 768px) {
  .product-layout {
    padding: 10px;
  }

  .card-body {
    padding: 20px;
  }

  .product-name {
    font-size: 20px;
  }

  .hair-types-list {
    gap: 8px;
  }

  .hair-type-item {
    font-size: 13px;
    padding: 6px 12px;
  }

  .product-card {
    padding: 16px;
  }
}
</style>
