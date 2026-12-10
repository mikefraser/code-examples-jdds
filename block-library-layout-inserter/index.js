(function () {
	"use strict";

	/************************************************************************/
	// This entry need to be wrapped in an IIFE because it need to be isolated against other modules in the chunk.
	!(function () {
		const element = window["wp"]["element"];
		const blocks = window["wp"]["blocks"];
		const blockEditor = window["wp"]["blockEditor"];
		const data = window["wp"]["data"];

		const switcherText = {
			title: "Choose Library Layout",
			instructions: "Select initial set of blocks, based on content type",
		};

		const variations = [
			{
				name: "publication",
				title: "Publication",
				description: "Code is poetry!",
				icon: "media-document",
				scope: ["block"],
				innerBlocks: [
					["acf/container",
						{
							backgroundColor: 'white-tint',
							className: 'is-style-document',
						},[
							['core/heading',{
								level: 1,
								placeholder: 'Add the page title here'
							}],
							[ 'core/paragraph', {
								placeholder: 'Optional additional paragraph. Other items to remember adding: featured Image, categories, content type',
								className: 'is-style-paragraph-large',
							}],
							['acf/content-meta'],
							['acf/download-card'],
							[ 'core/paragraph', {
								placeholder: 'Further Information about the Publication can go here.'
							}]
						]
					],
					["acf/container",
						{
							backgroundColor: 'blue-3',
						},[
							['acf/card-set', {
								data: {
									card_set_type: 'library',
									_card_set_type: 'field_641478ec3df1e',
									card_set_selection_library: 'collection',
									_card_set_selection_library: 'field_64147a2b3df1f'
								}
							}]
						]
					]
				],
			},
			{
				name: "video",
				title: "Video",
				icon: "video-alt3",
				scope: ["block"],
				innerBlocks:  [
					["acf/hero",
						{
							backgroundColor: 'black-0',
							textColor: 'white-full',
							className: 'is-style-centered',
						},[
							['core/heading',{
								level: 1,
								placeholder: 'Add the page title here'
							}],
							[ 'core/paragraph', {
								placeholder: 'Optional additional paragraph. Other items to remember adding: featured Image, categories, content type',
								className: 'is-style-paragraph-large'
							}],
							['acf/content-meta'],
							[ 'core/embed']
						]
					],
					["acf/container",
						{
							backgroundColor: 'blue-3',
						},[
							['acf/card-set', {
								data: {
									card_set_type: 'video',
									_card_set_type: 'field_641478ec3df1e',
									card_set_selection_default: 'recent',
									_card_set_selection_default: 'field_64147aeb3df20'
								}
							}]
						]
					]
				],
			},
			{
				name: "story",
				title: "Patient story",
				icon: "admin-users",
				scope: ["block"],
				innerBlocks: [
					["acf/hero",
						{
							backgroundColor: 'white-tint',
							className: 'is-style-expanded',
						},[
							['core/heading',{
								level: 1,
								placeholder: 'Add the page title here'
							}],
							[ 'core/paragraph', {
								placeholder: 'Optional additional paragraph. Other items to remember adding: featured Image, categories, content type',
								className: 'is-style-paragraph-large'
							}],
							['acf/content-meta']
						]
					],
					["acf/container",
						{
							className: 'is-style-article-left'
						},[
							[ 'core/paragraph', {
								placeholder: 'Article content here'
							}],
						]
					],
					["acf/container",
						{
							backgroundColor: 'orange-2',
						},[
							['acf/card-set', {
								data: {
									card_set_type: 'patient-stories',
									_card_set_type: 'field_641478ec3df1e',
									card_set_selection_default: 'recent',
									_card_set_selection_default: 'field_64147aeb3df20'
								}
							}]
						]
					]
				],
			},
			{
				name: "nurse",
				title: "Ask the nurse",
				icon: "heart",
				scope: ["block"],
				innerBlocks: [
					["acf/hero",
						{
							backgroundColor: 'white-tint',
							className: 'is-style-expanded',
						},[
							['core/heading',{
								level: 1,
								placeholder: 'Add the page title here'
							}],
							[ 'core/paragraph', {
								placeholder: 'Optional additional paragraph. Other items to remember adding: featured Image, categories, content type',
								className: 'is-style-paragraph-large'
							}],
							['acf/content-meta']
						]
					],
					["acf/container",
						{
							className: 'is-style-article-left'
						},[
							[ 'core/paragraph', {
								placeholder: 'Article content here'
							}],
						]
					],
					["acf/container",
						{
							backgroundColor: 'orange-3',
						},[
							['acf/card-set', {
								data: {
									card_set_type: 'ask-the-nurse',
									_card_set_type: 'field_641478ec3df1e',
									card_set_selection_default: 'recent',
									_card_set_selection_default: 'field_64147aeb3df20'
								}
							}]
						]
					]
				],
			},
			{
				name: "event",
				title: "Event",
				icon: "calendar-alt",
				scope: ["block"],
				innerBlocks: [
					["acf/hero",
						{
							backgroundColor: 'white-tint'
						},[
							['core/heading',{
								level: 1,
								placeholder: 'Add the page title here'
							}],
							['acf/content-meta']
						]
					],
					["acf/container",
						{
							className: 'is-style-article-left'
						},[
							['core/heading',{
								level: 2,
								placeholder: 'Who is this session for?'
							}],
							[ 'core/paragraph', {
								placeholder: 'Content here'
							}],
							['core/heading',{
								level: 2,
								placeholder: 'What is this session about?'
							}],
							[ 'core/paragraph', {
								placeholder: 'Content here'
							}],
						]
					],
					["acf/container",
						{
							backgroundColor: 'orange-3',
						},[
							['core/heading',{
								level: 2,
								placeholder: 'Include signup methods here'
							}],
							['gravityforms/form']
						]
					],
					["acf/container",
						{
							backgroundColor: 'blue-3',
						},[
							['acf/card-set', {
								data: {
									card_set_type: 'library',
									_card_set_type: 'field_641478ec3df1e',
									card_set_selection_library: 'collection',
									_card_set_selection_library: 'field_64147a2b3df1f'
								}
							}]
						]
					]
				],
			},
		];

		function EditContainer() {
			const blockProps = (0, blockEditor.useBlockProps)();
			const innerBlocksProps = (0, blockEditor.useInnerBlocksProps)(
				blockProps,
				{
					renderAppender: false,
				}
			);
			return (0, element.createElement)("div", innerBlocksProps);
		}
		function Placeholder(_ref) {
			const clientId = _ref.clientId;
			const setAttributes = _ref.setAttributes;
			const defaultVariation = variations[0];

			const _useDispatch = (0, data.useDispatch)(blockEditor.store);
			const replaceInnerBlocks = _useDispatch.replaceInnerBlocks;
			const blockProps = (0, blockEditor.useBlockProps)();

			return (0, element.createElement)(
				"div",
				blockProps,
				(0, element.createElement)(
					blockEditor.__experimentalBlockVariationPicker,
					{
						label: switcherText.title,
						instructions: switcherText.instructions,
						variations: variations,
						onSelect: function onSelect() {
							var variation =
								arguments.length > 0 && arguments[0] !== undefined
									? arguments[0]
									: defaultVariation;
							if (variation.attributes) {
								setAttributes(variation.attributes);
							}
							if (variation.innerBlocks) {
								replaceInnerBlocks(
									clientId,
									(0, blocks.createBlocksFromInnerBlocksTemplate)(
										variation.innerBlocks
									),
									true
								);
							}
						},
						allowSkip: false,
					}
				)
			);
		}

		// Edit - Switch between innerBlocks / Variation Picker based on content
		var Edit = function Edit(props) {
			const clientId = props.clientId;
			const hasInnerBlocks = (0, data.useSelect)(
				function (select) {
					return select(blockEditor.store).getBlocks(clientId).length > 0;
				},
				[clientId]
			);
			const Component = hasInnerBlocks
				? EditContainer // display the inner blocks
				: Placeholder; // or the variation picker

			return (0, element.createElement)(Component, props);
		};

		// Register Edit / Save functions
		(0, blocks.registerBlockType)("mys/block-library-layout-inserter", {
			edit: Edit,
			save: function save() {
				return (0, element.createElement)(
					"div",
					blockEditor.useBlockProps.save(),
					(0, element.createElement)(blockEditor.InnerBlocks.Content, null)
				);
			},
		});
	})();
})();
