/**
 * Custom functionality for Role Support Matrix block
 */

// Imports
import tools from '../../../src/scripts/tools.js';

export default class BlockRoleSupportMatrix {
	constructor() {
		this.rsm = document.querySelector('[data-ds-matrix]');

		if (!this.rsm) return;

		this.form = this.rsm.querySelector('[data-ds-role-form]');
		this.input = this.rsm.querySelector('[data-ds-role-input]');
		this.submit = this.rsm.querySelector('[data-ds-role-submit]');
		this.roleData = this.rsm.querySelectorAll('[data-ds-role-data] option');
		this.servicePanel = this.rsm.querySelector('[data-ds-service-panel]');
		this.name = this.rsm.querySelector('[data-ds-role-name]');
		this.services = this.rsm.querySelectorAll('[data-ds-service]');

		// Data Store
		this.store = [];
		this.setupStore();

		// Event Listeners - form submit, and on input change (looking for &nbsp;)
		// From here: https://stackoverflow.com/questions/23647359/how-do-i-get-the-change-event-for-a-datalist
		this.form.addEventListener('submit', (e) => {
			e.preventDefault();
			this.handleSubmit();
		});
		this.input.addEventListener('input', () => {
			if (this.input.value.includes('\u00A0')) {
				this.input.value = this.input.value.replace(/\u00A0/g, '');
			}
			this.handleSubmit();
		});
	}

	setupStore() {
		this.store = Array.from(this.roleData).map((option) => {
			const key = String(option.textContent.trim());
			const serviceIDs = (option.dataset.dsServiceIds || '')
				.split(',')
				.map((id) => id.trim())
				.filter(Boolean);
			const matchingServices = Array.from(this.services).filter((serviceNode) => serviceIDs.includes(serviceNode.dataset.dsService));
			return { [key]: matchingServices };
		});
	}

	handleSubmit() {
		const inputValue = this.input.value.trim();
		const matchedRole = this.store.find((role) => Object.keys(role)[0].toLowerCase() === inputValue.toLowerCase());

		if (matchedRole) {
			const servicesToShow = Object.values(matchedRole)[0];
			this.services.forEach((service) => {
				service.classList.remove('-default');
				if (servicesToShow.includes(service)) {
					service.classList.remove('-inactive');
					service.classList.add('-active');
				} else {
					service.classList.remove('-active');
					service.classList.add('-inactive');
				}
			});
			this.name.textContent = ' for ' + Object.keys(matchedRole)[0];
			this.servicePanel.hidden = false;
		} else {
			this.services.forEach((service) => {
				service.classList.remove('-active');
				service.classList.remove('-inactive');
				service.classList.add('-default');
			});
			this.name.textContent = '';
		}
	}
}
