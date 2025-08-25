import uniIcons from "@dcloudio/uni-ui/lib/uni-icons/uni-icons.vue";
import uniNumberBox from "@dcloudio/uni-ui/lib/uni-number-box/uni-number-box.vue";
import uniTransition from "@dcloudio/uni-ui/lib/uni-transition/uni-transition.vue";
import uniPopup from "@dcloudio/uni-ui/lib/uni-popup/uni-popup.vue";

import '@/util/util.js'

import {
	createSSRApp
} from "vue";
import App from "./App.vue";
export function createApp() {
	const app = createSSRApp(App);
	app.component("uni-icons", uniIcons);
	app.component("uni-number-box", uniNumberBox);
	app.component("uni-transition", uniTransition);
	app.component("uni-popup", uniPopup);

	return {
		app,
	};
}
