<template>
    <div class="logobar">
        <img class="logo" src="@/assets/logo.svg" alt="logo">
        <div class="titlebar">
            <span class="title">HubTab</span>
            <span class="desc">让标签井井有条</span>
        </div>
    </div>
</template>

<script setup>

    defineOptions({
        name: 'LogoBar'
    })

</script>

<style lang="scss" scoped>

    .logobar {
        width: 100%;
        height: min-content;
        display: flex;
        align-items: center;
        justify-content: flex-start;
        gap: 8px;

        .logo {
            width: 64px;
            height: 64px;
            object-fit: contain;
            object-position: center;
            flex: none;
        }

        .titlebar {
            height: 64px;
            padding-top: 2px;
            padding-bottom: 6px;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            justify-content: space-between;


            .title {
                font-size: 24px;
                line-height: 32px;
                font-weight: bold;
                color: #1a1a1a;
            }

            .desc {
                font-size: 12px;
                line-height: 16px;
                color: #71778B;
            }
        }
    }

</style>