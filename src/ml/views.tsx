import type { ComponentType } from 'react'
import { BoostView, ForestView, KnnView, LogitView, SvmView, TreeView } from './classify'
import { BackView, CnnView, ConvView, MemoryView, NeuronView, PlayView } from './deep'
import { DbscanView, HierView, KMeansView, PcaView, QView } from './groups'
import { AttendView, BayesView, EmbedView, NluView, PlaceView, SearchView, TransformerView, WriteView } from './language'
import { BiasView, DownhillView, ErrorsView, LineView } from './learn'

const views: Record<string, ComponentType> = {
  'linear-regression': LineView, 'gradient-descent': DownhillView, 'bias-variance': BiasView, 'confusion-matrix': ErrorsView,
  knn: KnnView, 'logistic-regression': LogitView, svm: SvmView, 'decision-tree': TreeView, 'random-forest': ForestView, 'gradient-boosting': BoostView,
  'k-means': KMeansView, dbscan: DbscanView, 'hierarchical-clustering': HierView, pca: PcaView, 'q-learning': QView,
  neuron: NeuronView, 'neural-network': PlayView, backpropagation: BackView, convolution: ConvView, cnn: CnnView, 'rnn-lstm': MemoryView,
  nlu: NluView, 'naive-bayes': BayesView, 'tf-idf': SearchView, 'word-embeddings': EmbedView, attention: AttendView, 'positional-encoding': PlaceView, transformer: TransformerView, 'text-generation': WriteView,
}
export default function Show({ slug }: { slug: string }) { const V = views[slug]; return V ? <V key={slug} /> : <p className="nothing">This picture is missing.</p> }
export { Hero } from './deep'
