<script setup>
const props = defineProps({
    to: { type: [String, Object], default: null },
    href: { type: String, default: null },
    disabled: { type: Boolean, default: false },
    processing: { type: Boolean, default: false },
    target: { type: String, default: null },
    className: { type: String, default: null },
    variant: { type: String, default: "primary" },
});
</script>

<template>
    <router-link v-if="to" class="button group" :disabled :to v-bind="$attrs">
        <slot />
    </router-link>
    <component v-else :is="href ? 'a' : 'button'" v-bind="$attrs" :class="[
        'body-md flex min-h-12 items-center justify-center gap-2 px-6 font-extrabold uppercase transition-colors',
        variant === 'secondary'
            ? '-secondary bg-fortaleza-blue text-white hover:bg-fortaleza-blue-dark'
            : '-primary bg-fortaleza-red text-white hover:bg-fortaleza-red-dark',
        disabled && 'pointer-events-none opacity-50',
        className,
    ]" :disabled="disabled" :aria-disabled="disabled || null" :target="href ? (target ?? '_blank') : null"
        :href="disabled ? null : href">
        <slot />
    </component>
</template>

<style scoped>
.-primary {
    background-image: repeating-linear-gradient(135deg,
            transparent 0,
            transparent 5px,
            var(--color-fortaleza-blue) 5px,
            var(--color-fortaleza-blue) 6px);
}

.-secondary {
    background-image: repeating-linear-gradient(135deg,
            transparent 0,
            transparent 5px,
            var(--color-fortaleza-red) 5px,
            var(--color-fortaleza-red) 6px);
}
</style>
