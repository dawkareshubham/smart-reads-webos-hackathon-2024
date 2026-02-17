import Button from '@enact/sandstone/Button';
import kind from '@enact/core/kind';
import {Panel, Header} from '@enact/sandstone/Panels';
import BooksGrid from '../components/Books/BooksGrid';

const MainPanel = kind({
	name: 'MainPanel',

	render: (props) => (
		<Panel {...props}>
			{/* <Header title="Smart Read" /> */}
			<BooksGrid navigateToBookRead={props.navigateToBookRead}/>
		</Panel>
	)
});

export default MainPanel;
