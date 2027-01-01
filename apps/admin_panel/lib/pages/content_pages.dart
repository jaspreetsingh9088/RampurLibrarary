import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:library_core/library_core.dart';
import 'package:url_launcher/url_launcher.dart';

import '../providers.dart';
import '../widgets.dart';

final _facilitiesProvider = StreamProvider<List<Facility>>((ref) => ref.watch(repoProvider).watchFacilities());
final _plansProvider = StreamProvider<List<MembershipPlan>>((ref) => ref.watch(repoProvider).watchPlans());
final _galleryProvider = StreamProvider<List<GalleryImage>>((ref) => ref.watch(repoProvider).watchGallery());
final _messagesProvider = StreamProvider<List<ContactMessage>>((ref) => ref.watch(repoProvider).watchContactMessages());

// The icon names understood by the website (see site/components/Icon.tsx).
const _iconChoices = ['book', 'wifi', 'chair', 'news', 'event', 'target', 'school', 'star', 'users', 'clock', 'leaf', 'device'];

// ===========================================================================
// Facilities
// ===========================================================================

class FacilitiesAdminPage extends ConsumerWidget {
  const FacilitiesAdminPage({super.key});

  Future<void> _edit(BuildContext context, WidgetRef ref, [Facility? f]) async {
    final title = TextEditingController(text: f?.title ?? '');
    final desc = TextEditingController(text: f?.description ?? '');
    final order = TextEditingController(text: '${f?.order ?? 0}');
    var icon = f?.icon ?? 'star';
    final ok = await showDialog<bool>(
      context: context,
      builder: (d) => StatefulBuilder(
        builder: (d, set) => AlertDialog(
          title: Text(f == null ? 'Add facility' : 'Edit facility'),
          content: SizedBox(
            width: 420,
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              TextField(controller: title, decoration: const InputDecoration(labelText: 'Title')),
              const SizedBox(height: 10),
              TextField(controller: desc, maxLines: 3, decoration: const InputDecoration(labelText: 'Description')),
              const SizedBox(height: 10),
              DropdownButtonFormField<String>(
                initialValue: _iconChoices.contains(icon) ? icon : 'star',
                decoration: const InputDecoration(labelText: 'Icon'),
                items: [for (final i in _iconChoices) DropdownMenuItem(value: i, child: Text(i))],
                onChanged: (v) => set(() => icon = v ?? 'star'),
              ),
              const SizedBox(height: 10),
              TextField(controller: order, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Sort order')),
            ]),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(d, false), child: const Text('Cancel')),
            FilledButton(onPressed: () => Navigator.pop(d, title.text.trim().isNotEmpty), child: const Text('Save')),
          ],
        ),
      ),
    );
    if (ok == true) {
      await guard(
        () => ref.read(repoProvider).saveFacility(Facility(id: f?.id ?? '', title: title.text.trim(), description: desc.text.trim(), icon: icon, order: int.tryParse(order.text) ?? 0)),
        success: 'Facility saved',
      );
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return ListView(children: [
      PageHeader('Facilities', subtitle: 'Shown on the website and the app', actions: [
        FilledButton.icon(onPressed: () => _edit(context, ref), icon: const Icon(Icons.add), label: const Text('Add facility')),
      ]),
      Padding(
        padding: const EdgeInsets.fromLTRB(24, 0, 24, 24),
        child: Panel(
          padding: EdgeInsets.zero,
          child: AsyncBody(
            value: ref.watch(_facilitiesProvider),
            builder: (items) => items.isEmpty
                ? const EmptyHint('No facilities yet')
                : Column(children: [
                    for (final f in items)
                      ListTile(
                        leading: CircleAvatar(backgroundColor: brandPrimary.withValues(alpha: 0.12), child: Text(f.icon.substring(0, 1).toUpperCase(), style: const TextStyle(color: brandPrimary))),
                        title: Text(f.title, style: const TextStyle(fontWeight: FontWeight.w700)),
                        subtitle: Text(f.description, maxLines: 2, overflow: TextOverflow.ellipsis),
                        trailing: Row(mainAxisSize: MainAxisSize.min, children: [
                          Pill('#${f.order} · ${f.icon}'),
                          IconButton(icon: const Icon(Icons.edit_outlined), onPressed: () => _edit(context, ref, f)),
                          IconButton(
                            icon: const Icon(Icons.delete_outline, color: dangerColor),
                            onPressed: () async {
                              if (await confirm(context, 'Delete "${f.title}"?', danger: true, ok: 'Delete')) {
                                await guard(() => ref.read(repoProvider).deleteFacility(f.id));
                              }
                            },
                          ),
                        ]),
                      ),
                  ]),
          ),
        ),
      ),
    ]);
  }
}

// ===========================================================================
// Membership plans
// ===========================================================================

class PlansAdminPage extends ConsumerWidget {
  const PlansAdminPage({super.key});

  Future<void> _edit(BuildContext context, WidgetRef ref, [MembershipPlan? p]) async {
    final name = TextEditingController(text: p?.name ?? '');
    final price = TextEditingController(text: '${p?.price ?? 0}');
    final features = TextEditingController(text: p?.features.join('\n') ?? '');
    final order = TextEditingController(text: '${p?.order ?? 0}');
    var period = p?.period ?? 'year';
    var highlighted = p?.highlighted ?? false;
    final ok = await showDialog<bool>(
      context: context,
      builder: (d) => StatefulBuilder(
        builder: (d, set) => AlertDialog(
          title: Text(p == null ? 'Add plan' : 'Edit plan'),
          content: SizedBox(
            width: 460,
            child: SingleChildScrollView(
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                TextField(controller: name, decoration: const InputDecoration(labelText: 'Plan name')),
                const SizedBox(height: 10),
                Row(children: [
                  Expanded(child: TextField(controller: price, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Price (0 = free)'))),
                  const SizedBox(width: 10),
                  Expanded(
                    child: DropdownButtonFormField<String>(
                      initialValue: period,
                      decoration: const InputDecoration(labelText: 'Period'),
                      items: const [
                        DropdownMenuItem(value: 'month', child: Text('per month')),
                        DropdownMenuItem(value: 'year', child: Text('per year')),
                        DropdownMenuItem(value: 'lifetime', child: Text('lifetime')),
                      ],
                      onChanged: (v) => period = v ?? 'year',
                    ),
                  ),
                ]),
                const SizedBox(height: 10),
                TextField(controller: features, maxLines: 6, decoration: const InputDecoration(labelText: 'Features (one per line)')),
                const SizedBox(height: 10),
                TextField(controller: order, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Sort order')),
                SwitchListTile(contentPadding: EdgeInsets.zero, title: const Text('Highlight as "Most Popular"'), value: highlighted, onChanged: (v) => set(() => highlighted = v)),
              ]),
            ),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(d, false), child: const Text('Cancel')),
            FilledButton(onPressed: () => Navigator.pop(d, name.text.trim().isNotEmpty), child: const Text('Save')),
          ],
        ),
      ),
    );
    if (ok == true) {
      await guard(
        () => ref.read(repoProvider).savePlan(MembershipPlan(
              id: p?.id ?? '',
              name: name.text.trim(),
              price: double.tryParse(price.text) ?? 0,
              period: period,
              features: features.text.split('\n').map((e) => e.trim()).where((e) => e.isNotEmpty).toList(),
              highlighted: highlighted,
              order: int.tryParse(order.text) ?? 0,
            )),
        success: 'Plan saved',
      );
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final currency = ref.watch(settingsProvider).value?.currency ?? '₹';
    return ListView(children: [
      PageHeader('Membership Plans', subtitle: 'The plans shown on the website', actions: [
        FilledButton.icon(onPressed: () => _edit(context, ref), icon: const Icon(Icons.add), label: const Text('Add plan')),
      ]),
      Padding(
        padding: const EdgeInsets.symmetric(horizontal: 24),
        child: AsyncBody(
          value: ref.watch(_plansProvider),
          builder: (plans) => plans.isEmpty
              ? const Panel(child: EmptyHint('No plans yet'))
              : Wrap(
                  spacing: 16,
                  runSpacing: 16,
                  children: [
                    for (final p in plans)
                      SizedBox(
                        width: 320,
                        child: Card(
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(16),
                            side: BorderSide(color: p.highlighted ? brandPrimary : Colors.transparent, width: 2),
                          ),
                          child: Padding(
                            padding: const EdgeInsets.all(18),
                            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                              Row(children: [
                                Expanded(child: Text(p.name, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 18))),
                                if (p.highlighted) const Pill('Popular', color: brandAccent),
                              ]),
                              const SizedBox(height: 6),
                              Text(p.price == 0 ? 'Free' : '$currency${p.price.toStringAsFixed(0)} / ${p.period}',
                                  style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: brandPrimary)),
                              const SizedBox(height: 10),
                              for (final f in p.features)
                                Padding(padding: const EdgeInsets.only(bottom: 4), child: Text('• $f', style: const TextStyle(fontSize: 13))),
                              const Divider(),
                              Row(children: [
                                Text('Order ${p.order}', style: Theme.of(context).textTheme.bodySmall),
                                const Spacer(),
                                IconButton(icon: const Icon(Icons.edit_outlined), onPressed: () => _edit(context, ref, p)),
                                IconButton(
                                  icon: const Icon(Icons.delete_outline, color: dangerColor),
                                  onPressed: () async {
                                    if (await confirm(context, 'Delete the "${p.name}" plan?', danger: true, ok: 'Delete')) {
                                      await guard(() => ref.read(repoProvider).deletePlan(p.id));
                                    }
                                  },
                                ),
                              ]),
                            ]),
                          ),
                        ),
                      ),
                  ],
                ),
        ),
      ),
      const SizedBox(height: 24),
    ]);
  }
}

// ===========================================================================
// Gallery
// ===========================================================================

class GalleryAdminPage extends ConsumerWidget {
  const GalleryAdminPage({super.key});

  Future<void> _edit(BuildContext context, WidgetRef ref, [GalleryImage? g]) async {
    final url = TextEditingController(text: g?.imageUrl ?? '');
    final caption = TextEditingController(text: g?.caption ?? '');
    final category = TextEditingController(text: g?.category ?? '');
    final order = TextEditingController(text: '${g?.order ?? 0}');
    final ok = await showDialog<bool>(
      context: context,
      builder: (d) => AlertDialog(
        title: Text(g == null ? 'Add photo' : 'Edit photo'),
        content: SizedBox(
          width: 440,
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            TextField(controller: url, decoration: const InputDecoration(labelText: 'Image URL', hintText: 'https://…')),
            const SizedBox(height: 10),
            TextField(controller: caption, decoration: const InputDecoration(labelText: 'Caption')),
            const SizedBox(height: 10),
            TextField(controller: category, decoration: const InputDecoration(labelText: 'Category (e.g. Study, Events)')),
            const SizedBox(height: 10),
            TextField(controller: order, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Sort order')),
            const SizedBox(height: 6),
            const Text('Tip: paste an image URL. Direct file upload needs Firebase Storage.', style: TextStyle(fontSize: 12)),
          ]),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(d, false), child: const Text('Cancel')),
          FilledButton(onPressed: () => Navigator.pop(d, caption.text.trim().isNotEmpty), child: const Text('Save')),
        ],
      ),
    );
    if (ok == true) {
      await guard(
        () => ref.read(repoProvider).saveGalleryImage(GalleryImage(id: g?.id ?? '', imageUrl: url.text.trim(), caption: caption.text.trim(), category: category.text.trim(), order: int.tryParse(order.text) ?? 0)),
        success: 'Saved',
      );
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return ListView(children: [
      PageHeader('Gallery', subtitle: 'Photos shown on the website gallery', actions: [
        FilledButton.icon(onPressed: () => _edit(context, ref), icon: const Icon(Icons.add_photo_alternate_outlined), label: const Text('Add photo')),
      ]),
      Padding(
        padding: const EdgeInsets.symmetric(horizontal: 24),
        child: AsyncBody(
          value: ref.watch(_galleryProvider),
          builder: (items) => items.isEmpty
              ? const Panel(child: EmptyHint('No photos yet'))
              : GridView.count(
                  crossAxisCount: MediaQuery.sizeOf(context).width > 900 ? 4 : 2,
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  mainAxisSpacing: 14,
                  crossAxisSpacing: 14,
                  childAspectRatio: 1.1,
                  children: [
                    for (final g in items)
                      Card(
                        clipBehavior: Clip.antiAlias,
                        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                          Expanded(
                            child: g.imageUrl.isEmpty
                                ? Container(color: brandPrimary.withValues(alpha: 0.1), child: const Center(child: Icon(Icons.image_outlined, size: 32)))
                                : Image.network(g.imageUrl, fit: BoxFit.cover, errorBuilder: (_, _, _) => const Center(child: Icon(Icons.broken_image_outlined))),
                          ),
                          Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                            child: Row(children: [
                              Expanded(child: Text(g.caption, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w600))),
                              IconButton(visualDensity: VisualDensity.compact, icon: const Icon(Icons.edit_outlined, size: 18), onPressed: () => _edit(context, ref, g)),
                              IconButton(
                                visualDensity: VisualDensity.compact,
                                icon: const Icon(Icons.delete_outline, size: 18, color: dangerColor),
                                onPressed: () async {
                                  if (await confirm(context, 'Delete this photo?', danger: true, ok: 'Delete')) {
                                    await guard(() => ref.read(repoProvider).deleteGalleryImage(g.id));
                                  }
                                },
                              ),
                            ]),
                          ),
                        ]),
                      ),
                  ],
                ),
        ),
      ),
      const SizedBox(height: 24),
    ]);
  }
}

// ===========================================================================
// Contact messages
// ===========================================================================

class MessagesAdminPage extends ConsumerWidget {
  const MessagesAdminPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return ListView(children: [
      const PageHeader('Messages', subtitle: 'Enquiries sent from the website contact form'),
      Padding(
        padding: const EdgeInsets.fromLTRB(24, 0, 24, 24),
        child: Panel(
          padding: EdgeInsets.zero,
          child: AsyncBody(
            value: ref.watch(_messagesProvider),
            builder: (items) => items.isEmpty
                ? const EmptyHint('No messages yet', icon: Icons.mark_email_read_outlined)
                : Column(children: [
                    for (final m in items)
                      ListTile(
                        leading: CircleAvatar(backgroundColor: m.handled ? okColor.withValues(alpha: 0.15) : brandAccent.withValues(alpha: 0.2), child: Icon(m.handled ? Icons.done : Icons.mail_outline, color: m.handled ? okColor : brandAccent)),
                        title: Text('${m.name}${m.subject.isEmpty ? '' : ' · ${m.subject}'}', style: const TextStyle(fontWeight: FontWeight.w700)),
                        subtitle: Text('${m.message}\n${m.email}${m.phone.isEmpty ? '' : ' · ${m.phone}'} · ${formatDateTime(m.createdAt)}'),
                        isThreeLine: true,
                        trailing: Row(mainAxisSize: MainAxisSize.min, children: [
                          IconButton(tooltip: 'Reply by email', icon: const Icon(Icons.reply), onPressed: () => launchUrl(Uri.parse('mailto:${m.email}?subject=Re: ${Uri.encodeComponent(m.subject.isEmpty ? 'Your enquiry' : m.subject)}'))),
                          IconButton(tooltip: m.handled ? 'Mark unread' : 'Mark handled', icon: Icon(m.handled ? Icons.undo : Icons.check_circle_outline), onPressed: () => ref.read(repoProvider).setContactHandled(m.id, !m.handled)),
                          IconButton(
                            icon: const Icon(Icons.delete_outline, color: dangerColor),
                            onPressed: () async {
                              if (await confirm(context, 'Delete this message?', danger: true, ok: 'Delete')) {
                                await guard(() => ref.read(repoProvider).deleteContactMessage(m.id));
                              }
                            },
                          ),
                        ]),
                      ),
                  ]),
          ),
        ),
      ),
    ]);
  }
}
