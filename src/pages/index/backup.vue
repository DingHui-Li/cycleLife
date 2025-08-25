<template>
  <div class="backup-page">
    <div class="item" @click="backup">
      <div class="icon">💾</div>
      <div class="right">
        <div class="title">备份</div>
        <div class="desc">将您的周期和记录数据导出为 TXT 文件</div>
      </div>
      <uni-icons type="right" size="16" color="#999"></uni-icons>
    </div>
    <div class="item" @click="recover">
      <div class="icon">📥</div>
      <div class="right">
        <div class="title">恢复</div>
        <div class="desc">将备份的 TXT 文件导入到程序中</div>
      </div>
      <uni-icons type="right" size="16" color="#999"></uni-icons>

    </div>
  </div>
</template>
<script setup>
import CryptoJS from 'crypto-js'

// 覆盖默认的随机数生成器
CryptoJS.lib.WordArray.random = function (nBytes) {
  // 使用微信小程序的getRandomValues生成随机数
  const words = [];
  const randomValues = wx.getRandomValues(new Uint8Array(nBytes));

  for (let i = 0; i < nBytes; i += 4) {
    let word = 0;
    // 将4个字节组合成一个32位字
    for (let j = 0; j < 4 && i + j < nBytes; j++) {
      word |= randomValues[i + j] << (24 - j * 8);
    }
    words.push(word);
  }

  return CryptoJS.lib.WordArray.create(words, nBytes);
};

const secretKey = 'sdfhkwsrhkweysdfn23423jk4i2323423423sdjkf';

function backup() {
  const data = uni.getStorageSync('cycle-list')
  const fsm = uni.getFileSystemManager()

  uni.showLoading()
  try {
    const jsonString = JSON.stringify(data, null, 2)
    // 使用AES加密
    const encryptedStr = CryptoJS.AES.encrypt(jsonString, secretKey).toString();
    const filePath = `${uni.env.USER_DATA_PATH}/周期助手备份数据-${new Date().format('yyyy-MM-dd-hh:mm:ss')}.txt`
    fsm.writeFileSync(filePath, encryptedStr, 'utf8')
    uni.hideLoading()

    uni.showModal({
      title: '备份',
      content: '请点击右上角 ⋮ 选择"转发"至《文件传输助手》',
      showCancel: false,
      success: () => {
        uni.openDocument({
          filePath: filePath,
          showMenu: true,
          success: () => { }
        })
      }
    })
  } catch {
    uni.hideLoading()
  }
}

function recover() {
  uni.showModal({
    title: "恢复",
    content: "请选择聊天(文件传输助手)中的备份文件",
    showCancel: false,
    success: () => {
      uni.chooseMessageFile({
        count: 1,
        extension: ['txt'],
        type: 'file',
        success: (res) => {
          const file = res.tempFiles[0]
          const fsm = uni.getFileSystemManager()
          fsm.readFile({
            filePath: file.path,
            encoding: 'utf-8',
            success: result => {
              try {
                const jsonString = CryptoJS.AES.decrypt(result.data, secretKey).toString(CryptoJS.enc.Utf8);
                const data = JSON.parse(jsonString)
                let str = ''
                data.forEach(item => {
                  str += `『${item.event}』:${item.record.length}次记录;`
                });
                uni.showModal({
                  title: "确认恢复?",
                  content: `识别到数据:${str}`,
                  success: res => {
                    if (res.confirm) {
                      uni.setStorageSync('cycle-list', data)
                      uni.showToast({
                        title: "数据恢复成功"
                      })
                    }
                  }
                })
              } catch (err) {
                console.log(err)
                uni.showToast({
                  title: '备份数据已受损',
                  icon: 'none'
                })
              }
            },
            fail: err => {
              console.log('文件读取失败')
              console.log(err)
            }
          })
        }
      })
    }
  })
}

</script>
<style lang="scss" scoped>
.backup-page {
  min-height: 100vh;
  background-color: #eee;
  padding: 30rpx;
  box-sizing: border-box;

  .item {
    background-color: #fff;
    border-radius: 30rpx;
    padding: 50rpx 30rpx;
    display: flex;
    align-items: center;
    margin-top: 30rpx;

    .icon {
      font-size: 60rpx;
    }

    .right {
      flex: 1;
      margin-left: 20rpx;
      margin-right: 10rpx;

      .title {
        font-size: 40rpx;
        color: #000;
        font-weight: bold;
      }

      .desc {
        margin-top: 5rpx;
        font-size: 28rpx;
        color: #777;
      }
    }

    &:active {
      opacity: 0.7;
    }
  }
}
</style>