<div style="text-align:center; margin-bottom:8px;">
@foreach (($brandImages ?? ['ind' => $logo ?? '']) as $brand => $image)
@if ($image)<img src="{{ $image }}" alt="{{ $brand === 'ind' ? 'Instituto Nicaragüense de Deportes' : 'Logo de la federación' }}" style="height:55px; width:auto; max-width:180px; margin:0 12px; vertical-align:middle;">@endif
@endforeach
</div>
