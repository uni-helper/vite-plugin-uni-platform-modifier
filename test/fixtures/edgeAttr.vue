<template>
  <view class.mp-weixin = "mp-class" class="default-class">
    <view :[obj.mp-weixin.value].mp-weixin="bound" />
    <button @click.mp-weixin.stop="onClick" />
  </view>
</template>
