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
        height: 64px;
        padding-block: 12px;
        display: flex;
        align-items: center;
        justify-content: flex-start;
        gap: 10px;

        .logo {
            width: 40px;
            height: 40px;
            object-fit: contain;
            object-position: center;
            flex: none;
        }

        .titlebar {
            min-width: 0;
            height: 40px;
            padding-block: 1px;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            justify-content: center;
            gap: 2px;


            .title {
                font-size: 18px;
                line-height: 22px;
                font-weight: 700;
                color: #1a1a1a;
            }

            .desc {
                font-size: 12px;
                line-height: 14px;
                color: #8A93A5;
            }
        }
    }

</style>
