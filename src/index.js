import { registerPlugin } from '@wordpress/plugins';
import { PluginSidebar } from '@wordpress/edit-post';
import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import NeoTrendsSeoSidebar from './components/NeoTrendsSeoSidebar';
import './assets/editor.css';

const NeoTrendsSeoPlugin = () => {
    return (
        <PluginSidebar
            name="neotrends-seo-sidebar"
            title={__('NeoTrends SEO', 'neotrends-seo')}
            icon="chart-line"
        >
            <PanelBody>
                <NeoTrendsSeoSidebar />
            </PanelBody>
        </PluginSidebar>
    );
};

registerPlugin('neotrends-seo-plugin', {
    render: NeoTrendsSeoPlugin,
});
